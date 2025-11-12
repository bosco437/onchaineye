
# GitHub Setup Instructions for Onchaineye

## Step 1: Create a GitHub Repository

1. Log into your GitHub account at https://github.com
2. Click the "+" icon in the top right and select "New repository"
3. Repository details:
   - **Repository name**: `onchaineye`
   - **Description**: "Professional blockchain analytics platform for multi-chain token analysis, wallet tracking & smart contract auditing"
   - **Visibility**: Public (or Private if you prefer)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
4. Click "Create repository"

## Step 2: Create a Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Token settings:
   - **Note**: "Onchaineye Repository Access"
   - **Expiration**: 90 days (or your preference)
   - **Scopes**: Select `repo` (Full control of private repositories)
4. Click "Generate token"
5. **IMPORTANT**: Copy the token immediately (it won't be shown again)

## Step 3: Push Your Code to GitHub

Run these commands in your terminal (replace YOUR_GITHUB_USERNAME and YOUR_TOKEN):

```bash
cd /home/ubuntu/onchaineye

# Add the GitHub remote (replace YOUR_GITHUB_USERNAME)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/onchaineye.git

# Push to GitHub (replace YOUR_TOKEN and YOUR_GITHUB_USERNAME)
git push -u https://YOUR_TOKEN@github.com/YOUR_GITHUB_USERNAME/onchaineye.git master
```

## Alternative: Use SSH (More Secure)

If you prefer SSH authentication:

1. Generate SSH key:
   ```bash
   ssh-keygen -t ed25519 -C "meglobal78@gmail.com"
   ```

2. Add SSH key to GitHub:
   - Copy the public key: `cat ~/.ssh/id_ed25519.pub`
   - Go to https://github.com/settings/keys
   - Click "New SSH key"
   - Paste the key and save

3. Push using SSH:
   ```bash
   cd /home/ubuntu/onchaineye
   git remote add origin git@github.com:YOUR_GITHUB_USERNAME/onchaineye.git
   git push -u origin master
   ```

## What's Already Done

✅ Git repository initialized
✅ All files committed
✅ Comprehensive README.md created
✅ MIT License added
✅ .gitignore configured
✅ Documentation in /docs folder
✅ All documentation PDFs generated
✅ Project structure organized

## Repository Contents

Your GitHub repository will include:

```
onchaineye/
├── README.md                           # Main project documentation
├── LICENSE                             # MIT License
├── GITHUB_SETUP_INSTRUCTIONS.md        # This file
├── .gitignore                          # Git ignore rules
├── docs/                               # Comprehensive documentation
│   ├── README.md
│   ├── DOCUMENTATION_SUMMARY.md
│   ├── DOCUMENTATION_SUMMARY.pdf
│   ├── getting-started.md
│   ├── features/
│   │   ├── overview.md
│   │   ├── token-analyzer.md
│   │   ├── wallet-tracker.md
│   │   └── watchlist.md
│   ├── premium/
│   │   └── subscription.md
│   ├── integrations/
│   │   └── telegram.md
│   ├── admin/
│   │   └── guide.md
│   └── api/
│       └── overview.md
└── nextjs_space/                       # Next.js application code
    ├── app/                            # App router pages
    ├── components/                     # React components
    ├── lib/                            # Utility libraries
    ├── prisma/                         # Database schema
    ├── public/                         # Static assets
    └── package.json                    # Dependencies
```

## Quick Reference

Your repository will be available at:
`https://github.com/YOUR_GITHUB_USERNAME/onchaineye`

## After Pushing to GitHub

1. Your README.md will be automatically displayed on the repository homepage
2. Documentation will be accessible in the `/docs` folder
3. Contributors can clone and contribute to your project
4. You can set up GitHub Actions for CI/CD
5. Enable GitHub Pages to host your documentation

## Updating Your Repository

After making changes:

```bash
cd /home/ubuntu/onchaineye
git add .
git commit -m "Your commit message"
git push origin master
```

## Need Help?

- GitHub Documentation: https://docs.github.com/en/get-started
- Onchaineye Live Site: https://onchaineye.online
- Contact: Check the contact page on onchaineye.online

---

**Note**: Make sure to keep your Personal Access Token secure and never commit it to your repository!
