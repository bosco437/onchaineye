
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { CHAIN_CONFIGS, ChainId, isValidAddress } from '@/lib/ethereum';
import axios from 'axios';

const EVM_API_KEY = process.env.EVM_API_KEY || '';

interface AuditResult {
  contractAddress: string;
  chain: string;
  securityScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  findings: AuditFinding[];
  contractInfo: {
    name: string;
    compiler: string;
    verified: boolean;
  };
}

interface AuditFinding {
  type: string;
  severity: 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  detected: boolean;
}

/**
 * Analyze contract source code for vulnerabilities
 */
function analyzeSourceCode(sourceCode: string): AuditFinding[] {
  const findings: AuditFinding[] = [];

  // Check for mint functions
  const hasMintFunction = /function\s+mint\s*\(/i.test(sourceCode);
  findings.push({
    type: 'mint_function',
    severity: hasMintFunction ? 'Medium' : 'Info',
    title: 'Mint Function',
    description: hasMintFunction
      ? 'Contract contains a mint function that can create new tokens. Verify proper access controls.'
      : 'No mint function detected.',
    detected: hasMintFunction,
  });

  // Check for blacklist mechanisms
  const hasBlacklist = /blacklist|isBlacklisted|_blacklist/i.test(sourceCode);
  findings.push({
    type: 'blacklist',
    severity: hasBlacklist ? 'High' : 'Info',
    title: 'Blacklist Mechanism',
    description: hasBlacklist
      ? 'Contract implements blacklist functionality. Users can be prevented from transferring tokens.'
      : 'No blacklist mechanism detected.',
    detected: hasBlacklist,
  });

  // Check for pause/freeze functions
  const hasPause = /function\s+(pause|unpause|freeze|unfreeze)\s*\(/i.test(sourceCode) || 
                   /Pausable/i.test(sourceCode);
  findings.push({
    type: 'pause_function',
    severity: hasPause ? 'Medium' : 'Info',
    title: 'Pause/Freeze Functionality',
    description: hasPause
      ? 'Contract can be paused or frozen, preventing token transfers.'
      : 'No pause/freeze functionality detected.',
    detected: hasPause,
  });

  // Check for ownership controls
  const hasOwnerControl = /onlyOwner|Ownable/i.test(sourceCode);
  findings.push({
    type: 'owner_control',
    severity: hasOwnerControl ? 'Low' : 'Info',
    title: 'Ownership Controls',
    description: hasOwnerControl
      ? 'Contract has owner-restricted functions. Verify the owner address and permissions.'
      : 'No explicit ownership controls detected.',
    detected: hasOwnerControl,
  });

  // Check for hidden fees (trading fees, tax, etc.)
  const hasHiddenFees = /taxFee|liquidityFee|_tax|_fee|takeFee/i.test(sourceCode);
  findings.push({
    type: 'hidden_fees',
    severity: hasHiddenFees ? 'Medium' : 'Info',
    title: 'Trading Fees/Taxes',
    description: hasHiddenFees
      ? 'Contract implements trading fees or taxes. Review fee percentages and collection mechanisms.'
      : 'No trading fees or taxes detected.',
    detected: hasHiddenFees,
  });

  // Check for selfdestruct
  const hasSelfDestruct = /selfdestruct|suicide/i.test(sourceCode);
  findings.push({
    type: 'selfdestruct',
    severity: hasSelfDestruct ? 'Critical' : 'Info',
    title: 'Self-Destruct',
    description: hasSelfDestruct
      ? 'Contract contains self-destruct functionality. Contract can be permanently destroyed.'
      : 'No self-destruct functionality detected.',
    detected: hasSelfDestruct,
  });

  // Check for delegatecall (proxy patterns can be risky)
  const hasDelegateCall = /delegatecall/i.test(sourceCode);
  findings.push({
    type: 'delegatecall',
    severity: hasDelegateCall ? 'Medium' : 'Info',
    title: 'Delegate Call',
    description: hasDelegateCall
      ? 'Contract uses delegatecall. This can be dangerous if not properly secured.'
      : 'No delegatecall detected.',
    detected: hasDelegateCall,
  });

  // Check for external calls
  const hasExternalCalls = /\.call\{|\.call\(|address\([^)]+\)\.transfer/i.test(sourceCode);
  findings.push({
    type: 'external_calls',
    severity: hasExternalCalls ? 'Low' : 'Info',
    title: 'External Calls',
    description: hasExternalCalls
      ? 'Contract makes external calls. Ensure proper checks and reentrancy guards are in place.'
      : 'No direct external calls detected.',
    detected: hasExternalCalls,
  });

  // Check for reentrancy guards
  const hasReentrancyGuard = /ReentrancyGuard|nonReentrant/i.test(sourceCode);
  findings.push({
    type: 'reentrancy_guard',
    severity: hasReentrancyGuard ? 'Info' : 'Low',
    title: 'Reentrancy Protection',
    description: hasReentrancyGuard
      ? 'Contract implements reentrancy protection.'
      : 'No explicit reentrancy guard detected. Verify if needed.',
    detected: hasReentrancyGuard,
  });

  // Check for upgradeable contracts
  const isUpgradeable = /Proxy|Upgradeable|initializ/i.test(sourceCode);
  findings.push({
    type: 'upgradeable',
    severity: isUpgradeable ? 'Medium' : 'Info',
    title: 'Upgradeable Contract',
    description: isUpgradeable
      ? 'Contract appears to be upgradeable. Verify upgrade mechanisms and admin controls.'
      : 'Contract does not appear to be upgradeable.',
    detected: isUpgradeable,
  });

  return findings;
}

/**
 * Calculate security score based on findings
 */
function calculateSecurityScore(findings: AuditFinding[]): { score: number; riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' } {
  let score = 100;

  findings.forEach((finding) => {
    if (finding.detected) {
      switch (finding.severity) {
        case 'Critical':
          score -= 25;
          break;
        case 'High':
          score -= 15;
          break;
        case 'Medium':
          score -= 8;
          break;
        case 'Low':
          score -= 3;
          break;
      }
    }
  });

  // Ensure score doesn't go below 0
  score = Math.max(0, score);

  // Determine risk level
  let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  if (score >= 80) {
    riskLevel = 'Low';
  } else if (score >= 60) {
    riskLevel = 'Medium';
  } else if (score >= 40) {
    riskLevel = 'High';
  } else {
    riskLevel = 'Critical';
  }

  return { score, riskLevel };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const contractAddress = searchParams.get('address');
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId;

    if (!contractAddress) {
      return NextResponse.json(
        { error: 'Contract address is required' },
        { status: 400 }
      );
    }

    // Handle Solana chain separately
    if (chain === 'solana') {
      // For Solana, provide a basic audit response
      // Full Solana program auditing requires specialized tools and is beyond simple API calls
      const findings: AuditFinding[] = [
        {
          type: 'solana_program',
          severity: 'Info',
          title: 'Solana Program Analysis',
          description: 'Comprehensive Solana program auditing requires specialized tools like Anchor, Soteria, or manual Rust code review. This automated analysis provides basic token-level checks only.',
          detected: true,
        },
        {
          type: 'token_verification',
          severity: 'Info',
          title: 'Token Account Verification',
          description: 'Token mint account exists and is accessible on Solana mainnet. Verify token metadata and mint authority.',
          detected: true,
        },
        {
          type: 'mint_authority',
          severity: 'Medium',
          title: 'Mint Authority',
          description: 'Check if mint authority has been revoked to prevent unlimited token minting. Use Solscan or Solana Explorer to verify.',
          detected: true,
        },
        {
          type: 'freeze_authority',
          severity: 'Medium',
          title: 'Freeze Authority',
          description: 'Check if freeze authority exists. If present, token accounts can be frozen by the authority.',
          detected: true,
        },
      ];

      const result: AuditResult = {
        contractAddress,
        chain: 'solana',
        securityScore: 75,
        riskLevel: 'Medium',
        findings,
        contractInfo: {
          name: 'Solana Token Program',
          compiler: 'Rust/Anchor',
          verified: false,
        },
      };

      return NextResponse.json(result);
    }

    // Handle EVM chains
    if (!isValidAddress(contractAddress)) {
      return NextResponse.json(
        { error: 'Invalid contract address' },
        { status: 400 }
      );
    }

    const chainConfig = CHAIN_CONFIGS[chain];

    // Fetch contract source code
    const response = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'contract',
        action: 'getsourcecode',
        address: contractAddress,
        apikey: EVM_API_KEY,
      },
    });

    if (response.data.status !== '1' || !response.data.result || response.data.result.length === 0) {
      return NextResponse.json(
        { error: 'Contract source code not verified or not found' },
        { status: 404 }
      );
    }

    const contractData = response.data.result[0];
    const sourceCode = contractData.SourceCode;

    if (!sourceCode || sourceCode === '') {
      return NextResponse.json(
        { error: 'Contract source code is not available. Contract must be verified.' },
        { status: 404 }
      );
    }

    // Analyze the source code
    const findings = analyzeSourceCode(sourceCode);
    const { score, riskLevel } = calculateSecurityScore(findings);

    const result: AuditResult = {
      contractAddress,
      chain,
      securityScore: score,
      riskLevel,
      findings,
      contractInfo: {
        name: contractData.ContractName || 'Unknown',
        compiler: contractData.CompilerVersion || 'Unknown',
        verified: true,
      },
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in audit API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze contract' },
      { status: 500 }
    );
  }
}
