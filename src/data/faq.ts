/**
 * Help centre content. Plain English for first-time users and older adults:
 * every crypto term is explained the first time it appears in an answer.
 * Answers use "\n\n" between paragraphs.
 */

export type FaqCategory = { id: string; title: string; description: string; icon: string };
export type FaqItem = { id: string; categoryId: string; question: string; answer: string; keywords?: string[] };

export const faqCategories: FaqCategory[] = [
  { id: 'getting-started', title: 'Getting started', description: 'What crypto is, and opening your account.', icon: 'sparkles' },
  { id: 'verification', title: 'Verifying your identity', description: 'Why we check your ID, and how long it takes.', icon: 'id-card' },
  { id: 'buying-selling', title: 'Buying & selling crypto', description: 'Paying for crypto, and turning it back into money.', icon: 'arrow-left-right' },
  { id: 'sending-receiving', title: 'Sending & receiving', description: 'Wallet addresses, networks and pending transfers.', icon: 'send' },
  { id: 'deposits-withdrawals', title: 'Deposits & withdrawals', description: 'Moving money between your bank or card and the app.', icon: 'landmark' },
  { id: 'fees', title: 'Fees explained', description: 'What you pay, and why some fees change.', icon: 'receipt' },
  { id: 'wallet-recovery', title: 'Wallet & recovery phrase', description: 'Keeping your crypto safe and getting back in.', icon: 'key-round' },
  { id: 'security-scams', title: 'Security & scams', description: 'Spotting scams and protecting your account.', icon: 'shield-check' },
];

export const faqItems: FaqItem[] = [
  // Getting started
  {
    id: 'what-is-crypto',
    categoryId: 'getting-started',
    question: 'What is crypto, in simple terms?',
    answer:
      'Crypto (short for cryptocurrency) is digital money that only exists online. Bitcoin and Ethereum are the best-known kinds.\n\nInstead of a bank keeping track of who owns what, every payment is written on a blockchain — a public record of all transactions that thousands of computers keep a copy of, so nobody can quietly change it.\n\nCrypto prices go up and down, sometimes a lot in one day. Only put in money you could afford to see fall in value.',
    keywords: ['bitcoin', 'ethereum', 'blockchain', 'beginner', 'explain'],
  },
  {
    id: 'create-account',
    categoryId: 'getting-started',
    question: 'How do I create an account?',
    answer:
      'Tap "Get started" at the top of any page. You will be asked for your name, your email address and a password.\n\nWe will send you an email with a link to confirm it is really you. After that, we will ask you to verify your identity before you can buy crypto. It takes about ten minutes in total.',
    keywords: ['sign up', 'register', 'open', 'join', 'new account'],
  },
  {
    id: 'is-it-safe-to-start',
    categoryId: 'getting-started',
    question: 'Do I need to understand crypto before I start?',
    answer:
      'No. You can start small — many people begin with $20 or less — and learn as you go. Every screen in the app explains what will happen before you confirm anything.\n\nIf you are ever unsure, stop and call us. A real person will talk it through with you. There is never any rush.',
    keywords: ['beginner', 'new', 'learn', 'small amount'],
  },
  {
    id: 'minimum-amount',
    categoryId: 'getting-started',
    question: 'What is the smallest amount I can buy?',
    answer:
      'You can buy as little as $10. You do not have to buy a whole Bitcoin — you can own a small piece of one, just like owning part of a pizza instead of the whole thing.',
    keywords: ['minimum', 'small', 'fraction', 'how much'],
  },

  // Verifying your identity
  {
    id: 'why-verify',
    categoryId: 'verification',
    question: 'Why do you need to check my ID?',
    answer:
      'The law requires us to know who our customers are. This is called KYC — short for "Know Your Customer". Banks do the same thing.\n\nIt also protects you: it makes it much harder for someone to open an account in your name.',
    keywords: ['kyc', 'identity', 'id check', 'passport', 'driving licence', 'license'],
  },
  {
    id: 'verification-time',
    categoryId: 'verification',
    question: 'How long does ID verification take?',
    answer:
      'Most checks are finished within a few minutes. Some take up to 1 business day if a person on our team needs to look at your documents.\n\nWe will email you as soon as it is done. You do not need to keep the app open while you wait.',
    keywords: ['kyc', 'waiting', 'pending', 'how long', 'verify'],
  },
  {
    id: 'verification-failed',
    categoryId: 'verification',
    question: 'My ID check failed. What should I do?',
    answer:
      'Do not worry — this usually happens because a photo was blurry or part of the document was cut off.\n\nTry again in good light, on a plain surface, with all four corners of the document showing. If it fails twice, ask us below and we will look at it with you.',
    keywords: ['rejected', 'declined', 'failed', 'photo', 'kyc'],
  },
  {
    id: 'which-documents',
    categoryId: 'verification',
    question: 'Which documents can I use?',
    answer:
      "A passport, a driver's license or a government ID card. It must be in date and show your photo. You will also be asked to take a quick selfie so we can match it to the photo on your document.",
    keywords: ['passport', 'driving licence', 'license', 'id card', 'selfie'],
  },

  // Buying & selling
  {
    id: 'how-to-buy',
    categoryId: 'buying-selling',
    question: 'How do I buy Bitcoin?',
    answer:
      'Tap "Buy", choose Bitcoin, type the amount in dollars, and choose how to pay — card, bank transfer, Apple Pay or PayPal.\n\nBefore you confirm, you will see exactly how much Bitcoin you will get and every fee you will pay. Nothing happens until you tap "Confirm".',
    keywords: ['purchase', 'bitcoin', 'btc', 'card', 'apple pay', 'paypal'],
  },
  {
    id: 'how-to-sell',
    categoryId: 'buying-selling',
    question: 'How do I sell crypto and get my money back?',
    answer:
      'Tap "Sell", choose the crypto and the amount. The money goes into your account balance straight away, in dollars.\n\nFrom there you can move it to your bank account. See "How long does a withdrawal take?" under Deposits & withdrawals.',
    keywords: ['cash out', 'sell', 'withdraw', 'dollars'],
  },
  {
    id: 'price-changed',
    categoryId: 'buying-selling',
    question: 'Why did the price change while I was buying?',
    answer:
      'Crypto prices move every few seconds. When you start a purchase, we hold the price for a short time (shown on screen). If the time runs out, we show you the new price and ask you to confirm again — you are never charged a price you did not see.',
    keywords: ['price', 'quote', 'expired', 'different amount'],
  },
  {
    id: 'is-crypto-insured',
    categoryId: 'buying-selling',
    question: 'Is my crypto insured?',
    answer:
      'Not in the way bank savings are. In the U.S., money in a bank account is usually protected by the FDIC (a government agency) up to a limit. Crypto is not covered by FDIC insurance, and the value of crypto can go down.\n\nWe protect your account with strong security, and we keep customer crypto separate from our own. But no company can promise that crypto will keep its value. If you would like the details for your account, ask us below.',
    keywords: ['insurance', 'fdic', 'protected', 'safe', 'guarantee', 'lose money'],
  },

  // Sending & receiving
  {
    id: 'wallet-address',
    categoryId: 'sending-receiving',
    question: 'What is a wallet address?',
    answer:
      'A wallet address is like an account number for crypto. It is a long line of letters and numbers, for example 0x71C7…d8976F.\n\nTo receive crypto, you share your address. To send crypto, you paste the other person\'s address. Always copy and paste it — never type it by hand — and check the first and last few characters match.',
    keywords: ['address', 'receive', 'account number', 'qr code'],
  },
  {
    id: 'transfer-pending',
    categoryId: 'sending-receiving',
    question: 'Why is my transfer still pending?',
    answer:
      'A transfer is "pending" while the blockchain (the public record of all transactions) confirms it. Most transfers finish in 1 to 30 minutes. When a network is very busy, it can take a few hours.\n\nYou do not need to do anything. If it has been pending for more than 24 hours, ask us below and include the transaction ID — we will find out what is happening.',
    keywords: ['pending', 'stuck', 'waiting', 'where is my transfer', 'not arrived', 'missing'],
  },
  {
    id: 'wrong-network',
    categoryId: 'sending-receiving',
    question: 'I sent crypto to the wrong network — can I get it back?',
    answer:
      'A network is the road your crypto travels on — for example Ethereum, Tron or Solana. The same coin, like USDT, can travel on several roads, and both sides must use the same one.\n\nSometimes we can recover crypto sent on the wrong network, but not always, and it can take several weeks. Please contact us straight away with the transaction ID, the amount and both networks. Do not send more to "test" it.',
    keywords: ['wrong network', 'lost', 'recover', 'chain', 'usdt', 'mistake'],
  },
  {
    id: 'cancel-transfer',
    categoryId: 'sending-receiving',
    question: 'Can I cancel a transfer I already sent?',
    answer:
      'Unfortunately, no. Once a crypto transfer is on the blockchain, it cannot be reversed — not by us, and not by anyone. This is why the app asks you to check the address and amount before you confirm.\n\nIf you sent it to the wrong person, contact us anyway. We cannot promise to get it back, but we will tell you honestly what your options are.',
    keywords: ['undo', 'reverse', 'cancel', 'wrong address', 'refund'],
  },

  // Deposits & withdrawals
  {
    id: 'add-money',
    categoryId: 'deposits-withdrawals',
    question: 'How do I add money to the app?',
    answer:
      'Tap "Add money" and choose a bank transfer or a debit card. Card payments arrive in seconds. Bank transfers usually take 1 to 3 business days, but they cost less.',
    keywords: ['deposit', 'fund', 'top up', 'bank transfer', 'card'],
  },
  {
    id: 'withdrawal-time',
    categoryId: 'deposits-withdrawals',
    question: 'How long does a withdrawal to my bank take?',
    answer:
      'Usually 1 to 3 business days. Business days are Monday to Friday, not counting public holidays — so a withdrawal on Friday evening may arrive on Tuesday.\n\nYou will get an email when the money leaves us.',
    keywords: ['withdraw', 'bank', 'cash out', 'how long', 'not arrived'],
  },
  {
    id: 'deposit-missing',
    categoryId: 'deposits-withdrawals',
    question: 'My deposit has not arrived. What should I do?',
    answer:
      'First, check the date — bank transfers can take up to 3 business days. If it has been longer, ask us below with the amount, the date and your bank\'s reference. We will trace it for you.',
    keywords: ['missing', 'not arrived', 'where is my money', 'deposit'],
  },
  {
    id: 'card-declined',
    categoryId: 'deposits-withdrawals',
    question: 'Why was my card declined?',
    answer:
      'Some banks block crypto purchases by default, or ask you to approve them first. Your bank may have sent you a text message to confirm it was you.\n\nTry approving it with your bank, or use a bank transfer instead.',
    keywords: ['declined', 'card', 'payment failed', 'rejected'],
  },

  // Fees
  {
    id: 'gas-fee',
    categoryId: 'fees',
    question: 'What is a network (gas) fee?',
    answer:
      'A network fee — on Ethereum it is called a "gas" fee — is a small payment to the computers that record your transfer on the blockchain (the public record of all transactions). It does not go to us.\n\nYou only pay it when crypto moves on the blockchain, for example when you send it to another wallet.',
    keywords: ['gas', 'network fee', 'miner', 'ethereum'],
  },
  {
    id: 'fees-change',
    categoryId: 'fees',
    question: 'Why do fees change?',
    answer:
      'Network fees go up when many people are sending crypto at the same time, a bit like taxi prices at rush hour. Our own fee stays the same.\n\nYou will always see the full fee before you confirm. If it seems high, you can wait and try later.',
    keywords: ['expensive', 'high fee', 'different', 'busy'],
  },
  {
    id: 'app-fees',
    categoryId: 'fees',
    question: 'What fees does the app charge?',
    answer:
      'We charge a small fee when you buy or sell, shown in dollars before you confirm. There is no monthly fee and no fee to hold crypto in the app.\n\nYou can see every fee you have paid in "Activity".',
    keywords: ['cost', 'price', 'charge', 'commission', 'spread'],
  },
  {
    id: 'hidden-fees',
    categoryId: 'fees',
    question: 'Are there any hidden fees?',
    answer:
      'No. Every fee is shown on the screen before you confirm, in dollars. If anything in your Activity does not look right, ask us and we will explain it line by line.',
    keywords: ['hidden', 'surprise', 'extra'],
  },

  // Wallet & recovery
  {
    id: 'recovery-phrase',
    categoryId: 'wallet-recovery',
    question: 'What is a recovery phrase (seed phrase)?',
    answer:
      'A recovery phrase is a list of 12 or 24 ordinary words that works like a master key to a crypto wallet. Anyone who has the words can take everything in that wallet.\n\nWrite it on paper and keep it somewhere safe, like where you keep your passport. Never type it into a website, never take a photo of it, and never share it with anyone — including us.',
    keywords: ['seed phrase', 'secret phrase', '12 words', '24 words', 'backup'],
  },
  {
    id: 'lost-phone',
    categoryId: 'wallet-recovery',
    question: 'What if I lose my phone?',
    answer:
      'Your crypto is not stored on your phone, so it is not lost with it. Call us straight away and we will lock your account so nobody else can use it.\n\nOn your new phone, download the app and log in. We will check it is really you before anything can be moved.',
    keywords: ['stolen', 'lost', 'new phone', 'lock account'],
  },
  {
    id: 'forgot-password',
    categoryId: 'wallet-recovery',
    question: 'I forgot my password. How do I get back in?',
    answer:
      'On the log in screen, choose "Forgot password?" and enter your email. We will send you a link to choose a new one. The link works for one hour.',
    keywords: ['reset', 'locked out', 'cannot log in', 'login'],
  },
  {
    id: 'what-is-2fa',
    categoryId: 'wallet-recovery',
    question: 'What is 2FA, and do I need it?',
    answer:
      '2FA stands for "two-factor authentication". After your password, you also enter a 6-digit code from your phone. So even if someone guesses your password, they still cannot get in.\n\nWe strongly recommend turning it on. You can do it in Settings → Security.',
    keywords: ['two factor', 'authenticator', 'code', 'security'],
  },

  // Security & scams
  {
    id: 'spot-scam',
    categoryId: 'security-scams',
    question: 'How do I spot a crypto scam?',
    answer:
      'Be very careful if someone:\n\n• promises you will "double your money" or get guaranteed returns\n• tells you to act fast, or to keep it secret from your family\n• asks for your recovery phrase, password or 2FA code\n• met you online and later asks you to invest\n\nWhen in doubt, stop and call us on our official number. It is never rude to hang up.',
    keywords: ['scam', 'fraud', 'fake', 'romance', 'investment', 'double'],
  },
  {
    id: 'we-never-ask',
    categoryId: 'security-scams',
    question: 'Will you ever ask for my recovery phrase or password?',
    answer:
      'Never. Not by phone, email, text message or chat. Anyone who asks for your recovery phrase, password or 2FA code is a scammer — even if they say they are from us.',
    keywords: ['seed phrase', 'password', 'phishing', 'impersonation', 'support scam'],
  },
  {
    id: 'scammed',
    categoryId: 'security-scams',
    question: 'I think I have been scammed. What should I do?',
    answer:
      'Call us straight away — we can lock your account to stop anything else from moving. Then change your password, and report it to the police or to the FTC at reportfraud.ftc.gov.\n\nYou have done nothing to be ashamed of. Scammers are professionals, and they target careful people too.',
    keywords: ['scammed', 'fraud', 'stolen', 'hacked', 'report'],
  },
  {
    id: 'real-contact',
    categoryId: 'security-scams',
    question: 'How do I know a message is really from you?',
    answer:
      'We only email you from our own website address, and we only call from our official number shown on this page. We will never ask you to move your crypto "to keep it safe".\n\nIf you are unsure, do not click any links. Open the app yourself, or call us on the number on this page.',
    keywords: ['phishing', 'fake email', 'text', 'official', 'impersonation'],
  },
];

/** Topics for the "Ask a question" form. */
export const OTHER_TOPIC = { id: 'other', title: 'Something else' } as const;
export const topicOptions: ReadonlyArray<{ id: string; title: string }> = [
  ...faqCategories.map(({ id, title }) => ({ id, title })),
  OTHER_TOPIC,
];

/** Topics that show the optional "Transaction details" group. */
export const TRANSACTION_TOPICS: readonly string[] = ['buying-selling', 'sending-receiving', 'deposits-withdrawals'];

export const ASSETS = ['BTC', 'ETH', 'USDT', 'USDC', 'SOL', 'Other'] as const;
export const NETWORKS = ['Bitcoin', 'Ethereum', 'BNB Smart Chain', 'Tron', 'Solana', 'Polygon', 'Other'] as const;
