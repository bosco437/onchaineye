
# Token Analyzer

**Status:** Always Free

The Token Analyzer provides comprehensive analysis of any token across supported blockchain networks, helping you make informed investment decisions.

## Supported Networks

- Ethereum
- BNB Smart Chain
- Base
- Polygon
- Optimism
- Arbitrum
- Solana

## How to Analyze a Token

### Step 1: Select Network

1. Navigate to **Token Analyzer** from the main menu
2. Click the network dropdown
3. Select the blockchain where the token exists

### Step 2: Enter Contract Address

1. Paste the token's contract address
2. Address formats:
   - **EVM chains:** 0x... (42 characters)
   - **Solana:** Token mint address (Base58)
3. Click **"Analyze Token"**

### Step 3: Review Results

The analyzer displays comprehensive token information across multiple sections.

## Analysis Sections

### Token Information

**Basic Metadata:**
- Token name
- Token symbol
- Decimals
- Contract address

**Market Data:**
- Current price (USD)
- Market capitalization
- Total supply
- Circulating supply

### Holder Distribution

**Top Holders:**
- Top 10 holder addresses
- Balance amount
- Percentage of total supply
- Holder rank

**Concentration Analysis:**
- Top holder concentration
- Whale identification
- Distribution patterns
- Risk assessment

### Risk Analysis

The analyzer identifies potential risk factors:

#### High Risk Indicators 🔴
- **Ownership Concentration:** Top holder owns >50% of supply
- **Low Liquidity:** Insufficient liquidity for trading
- **Unverified Contract:** Source code not verified
- **Suspicious Patterns:** Unusual holder distribution

#### Medium Risk Indicators 🟡
- **Moderate Concentration:** Top holder owns 25-50%
- **Limited Trading History:** New or low-volume token
- **Few Holders:** Limited holder base

#### Low Risk Indicators 🟢
- **Distributed Ownership:** No single large holder
- **Good Liquidity:** Sufficient trading liquidity
- **Verified Contract:** Source code verified
- **Active Trading:** Consistent trading volume

### Contract Details

- Contract creation date
- Creator address
- Verification status
- Source code availability

## Use Cases

### For Investors

**Due Diligence:**
- Verify token legitimacy
- Check holder concentration
- Assess risk level
- Review contract verification

**Portfolio Research:**
- Compare multiple tokens
- Analyze holder patterns
- Track token metrics
- Monitor changes over time

### For Traders

**Trading Analysis:**
- Check liquidity before trading
- Identify whale wallets
- Monitor holder behavior
- Assess market depth

**Risk Management:**
- Identify high-risk tokens
- Avoid scam tokens
- Verify contract security
- Check for red flags

### For Developers

**Competitive Analysis:**
- Research similar tokens
- Study holder distribution
- Analyze token economics
- Learn from successful projects

## Chain-Specific Features

### EVM Chains (Ethereum, BSC, etc.)

**Available Data:**
- Full holder list (API dependent)
- Contract source code
- Etherscan verification
- Token transfers history

**Limitations:**
- Some data requires Alchemy Pro API
- Rate limits apply
- Historical data may be limited

### Solana

**Available Data:**
- Token metadata from Helius
- SPL token information
- Mint authority
- Freeze authority

**Unique Features:**
- Program-derived addresses
- Associated token accounts
- Token extensions

## Understanding Risk Factors

### Critical Risks ⚠️

**Honeypot Detection:**
- Cannot sell after buying
- Hidden transfer restrictions
- Malicious contract code

**Rug Pull Indicators:**
- Developer holds >90% supply
- Liquidity not locked
- Minting still enabled

### Warning Signs

**High Concentration:**
```
Top holder: 45%
Top 5 holders: 78%
Risk Level: High
```

**Low Liquidity:**
```
Liquidity: $5,000
Market Cap: $500,000
Risk Level: Medium
```

### Healthy Indicators

**Good Distribution:**
```
Top holder: 8%
Top 10 holders: 35%
Risk Level: Low
```

**Verified Contract:**
```
✅ Source Code Verified
✅ Audit Available
✅ Liquidity Locked
```

## Tips & Best Practices

### Research Multiple Sources

Don't rely solely on one tool:
- ✅ Check multiple analyzers
- ✅ Review the project website
- ✅ Read the whitepaper
- ✅ Join community channels
- ✅ Verify team information

### Red Flags to Watch

- ❌ Anonymous team
- ❌ No website or social media
- ❌ Promises of guaranteed returns
- ❌ Extreme holder concentration
- ❌ Unverified contract
- ❌ No liquidity

### Green Flags

- ✅ Doxxed team
- ✅ Active community
- ✅ Verified contract
- ✅ Locked liquidity
- ✅ Regular updates
- ✅ Transparent communication

## Limitations

### API Restrictions

**Free Tier:**
- Basic holder data
- Limited historical data
- Standard rate limits

**Some Features Require:**
- Alchemy Pro API subscription
- Extended rate limits
- Historical analytics

### Data Accuracy

- Holder data is snapshot-based
- Prices may have slight delays
- New tokens may have incomplete data
- Some metrics depend on liquidity

## Error Handling

### "Token Not Found"
- Verify the contract address
- Ensure you selected the correct chain
- Check if the token exists on that network

### "API Rate Limit"
- Wait a few moments
- System will retry automatically
- Consider using during off-peak hours

### "Insufficient Data"
- Token may be too new
- Low trading activity
- Try again later

## API Integration

Developers can integrate token analysis:

```javascript
// Get token info
GET /api/token/info?address={address}&chain={chain}

// Get token holders
GET /api/token/holders?address={address}&chain={chain}

// Get token analytics
GET /api/token/analytics?address={address}&chain={chain}
```

[View API Documentation →](../api/token.md)

## Advanced Features

### Holder Visualization

View holders in [Bubble Maps](bubble-maps.md) for visual distribution analysis.

### Historical Tracking

(Coming Soon)
- Price history charts
- Holder growth over time
- Trading volume trends

### Comparative Analysis

(Coming Soon)
- Compare multiple tokens
- Benchmark against similar projects
- Industry averages

## Next Steps

- Try [Bubble Maps](bubble-maps.md) for visual analysis
- Use [Wallet Tracker](wallet-tracker.md) to monitor top holders
- Read about [Smart Contract Audit](audit.md)
- Explore [Premium Features](../premium/subscription.md)
