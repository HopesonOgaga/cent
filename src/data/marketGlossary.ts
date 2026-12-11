import type { MarketCategory } from '../types/market';

/** Plain-English explanations for every term on the Markets pages. No hype, no predictions. */
export const glossary = {
  marketCap: 'Market cap = price × number of coins in existence. It shows how much all of a coin is worth together.',
  totalMarketCap: 'The combined market cap of every coin we track: price × number of coins, added up.',
  volume: 'How much of this was bought and sold in the last 24 hours, in money. Higher volume usually means it is easier to buy or sell.',
  btcDominance: "Bitcoin's share of the whole crypto market's value. 54% means Bitcoin is worth 54% of all crypto together.",
  coinsTracked: 'How many different coins our price provider follows.',
  change1h: 'How much the price has gone up or down in the last hour.',
  change24h: 'How much the price has gone up or down in the last 24 hours.',
  change7d: 'How much the price has gone up or down in the last 7 days.',
  sparkline: 'A small line showing how the price moved over the last 7 days.',
  rank: 'Position by market cap. #1 is the most valuable coin.',
  watchlist: 'Tap the star to save a coin to your watchlist on this device.',
  circulatingSupply: 'How many coins exist and can be bought and sold today.',
  maxSupply: 'The most coins that can ever exist. Some coins have no maximum.',
  ath: 'All-time high: the highest price this coin has ever reached, and how far today’s price is from it.',
  range24h: 'The lowest and highest price in the last 24 hours. The marker shows where the price is now.',
  trending: 'The coins people searched for most in the last day. Popular does not mean good.',
  gainers: 'The coins whose price rose most in the last 24 hours (from the 100 biggest).',
  losers: 'The coins whose price fell most in the last 24 hours (from the 100 biggest).',
} as const;

export const categoryInfo: Record<MarketCategory, { label: string; tip: string }> = {
  all: { label: 'All', tip: 'Every coin, biggest first.' },
  top10: { label: 'Top 10', tip: 'The 10 most valuable coins by market cap.' },
  stablecoins: { label: 'Stablecoins', tip: 'Coins designed to stay at a fixed value, usually one US dollar.' },
  'layer-1': { label: 'Layer 1', tip: 'The main networks that other apps and coins are built on, like Bitcoin and Ethereum.' },
  defi: { label: 'DeFi', tip: 'Decentralised finance: apps for lending, borrowing and swapping without a bank.' },
  meme: { label: 'Meme', tip: 'Coins that started as internet jokes. Their prices can swing a lot.' },
};

export const learnCards = [
  {
    id: 'market-cap',
    title: 'What is market cap?',
    body: 'Market cap is the price of one coin multiplied by how many coins exist. It tells you how big a coin is overall, which is often more useful than the price of a single coin. A coin can be cheap per coin and still be very large in total.',
  },
  {
    id: 'price-changes',
    title: 'Why do prices change?',
    body: 'Crypto prices move when more people want to buy than sell, or the other way round. News, the wider economy and big buyers or sellers can all move prices, sometimes quickly. Nobody can reliably say what a price will do next.',
  },
  {
    id: 'stablecoin',
    title: 'What is a stablecoin?',
    body: 'A stablecoin is a coin designed to keep a steady value, usually one US dollar. People use stablecoins to hold or send money without the big price swings of other coins. They are not bank deposits, so they are not protected the same way.',
  },
] as const;
