/**
 * Small curated glossary used for educational answers when no document
 * evidence exists. Definitions are general and do not reference live data.
 */
export const GLOSSARY = [
  {
    term: 'nav',
    aliases: ['net asset value', 'নাভ'],
    en: 'Net Asset Value (NAV) is the value of one unit of a mutual fund. It equals the fund assets minus liabilities, divided by the number of units. NAV changes as the fund investments change in value.',
    bn: 'নেট অ্যাসেট ভ্যালু (NAV) হলো মিউচুয়াল ফান্ডের এক ইউনিটের মূল্য। ফান্ডের সম্পদ থেকে দায় বাদ দিয়ে ইউনিট সংখ্যা দিয়ে ভাগ করলে NAV পাওয়া যায়।',
  },
  {
    term: 'aum',
    aliases: ['assets under management'],
    en: 'Assets Under Management (AUM) is the total market value of investments that a fund or an asset management company manages.',
    bn: 'অ্যাসেটস আন্ডার ম্যানেজমেন্ট (AUM) হলো একটি ফান্ড বা সম্পদ ব্যবস্থাপনা কোম্পানি যে মোট বিনিয়োগ পরিচালনা করে তার বাজারমূল্য।',
  },
  {
    term: 'expense ratio',
    aliases: ['management fee', 'expense'],
    en: 'The expense ratio is the yearly fund management cost, shown as a percentage of fund assets. A higher ratio reduces the return an investor keeps.',
    bn: 'এক্সপেন্স রেশিও হলো ফান্ড পরিচালনার বার্ষিক খরচ, যা ফান্ডের সম্পদের শতাংশ হিসেবে দেখানো হয়। বেশি রেশিও মানে বিনিয়োগকারীর হাতে কম রিটার্ন থাকবে।',
  },
  {
    term: 'volatility',
    aliases: ['standard deviation'],
    en: 'Volatility measures how much a value moves around its average. Higher volatility means larger up and down movements. FundBridge shows it only when enough NAV history exists.',
    bn: 'ভোলাটিলিটি বোঝায় একটি মান তার গড়ের চারপাশে কতটা ওঠানামা করে। বেশি ভোলাটিলিটি মানে বেশি ওঠানামা। পর্যাপ্ত NAV ইতিহাস থাকলে তবেই FundBridge এটি দেখায়।',
  },
  {
    term: 'max drawdown',
    aliases: ['maximum drawdown', 'drawdown'],
    en: 'Maximum drawdown is the largest fall from a peak value to the next low point. It shows the worst loss a holder would have seen in the period.',
    bn: 'সর্বোচ্চ ড্রডাউন হলো একটি শীর্ষ মান থেকে পরবর্তী সর্বনিম্ন মান পর্যন্ত সবচেয়ে বড় পতন। এটি নির্দিষ্ট সময়ে সবচেয়ে খারাপ ক্ষতি দেখায়।',
  },
  {
    term: 'diversification',
    aliases: ['diversify'],
    en: 'Diversification means spreading money across different funds, sectors or projects so one loss does not damage the whole portfolio.',
    bn: 'ডাইভার্সিফিকেশন মানে বিভিন্ন ফান্ড, খাত বা প্রকল্পে টাকা ছড়িয়ে দেওয়া, যাতে একটি ক্ষতিতে পুরো পোর্টফোলিও ক্ষতিগ্রস্ত না হয়।',
  },
  {
    term: 'sip',
    aliases: ['systematic investment plan', 'monthly investment'],
    en: 'A Systematic Investment Plan (SIP) invests a fixed amount at regular intervals instead of one large payment. It is a planning method, not a guarantee of return.',
    bn: 'সিস্টেমেটিক ইনভেস্টমেন্ট প্ল্যান (SIP) একবার বড় টাকা না দিয়ে নিয়মিত বিরতিতে নির্দিষ্ট পরিমাণ বিনিয়োগ করে। এটি পরিকল্পনার পদ্ধতি, রিটার্নের নিশ্চয়তা নয়।',
  },
  {
    term: 'crowdfunding',
    aliases: ['campaign funding', 'crowd funding'],
    en: 'Crowdfunding collects small amounts from many people to fund a project. Contributions may be at risk and are usually not liquid. On FundBridge all contributions are simulated.',
    bn: 'ক্রাউডফান্ডিং অনেক মানুষের কাছ থেকে ছোট ছোট অর্থ সংগ্রহ করে একটি প্রকল্পে অর্থায়ন করে। এই অর্থ ঝুঁকিতে থাকতে পারে এবং সাধারণত সহজে বিক্রি করা যায় না। FundBridge-এ সব অবদান সিমুলেটেড।',
  },
  {
    term: 'risk disclosure',
    aliases: ['risk disclosure', 'risk statement'],
    en: 'A risk disclosure explains the main risks of an investment or project, such as loss of capital, delay or market movement. Read it before investing.',
    bn: 'ঝুঁকি প্রকাশনায় বিনিয়োগ বা প্রকল্পের প্রধান ঝুঁকি ব্যাখ্যা করা হয়, যেমন মূলধন হারানো, বিলম্ব বা বাজারের ওঠানামা। বিনিয়োগের আগে এটি পড়ুন।',
  },
  {
    term: 'mutual fund',
    aliases: ['open end fund', 'closed end fund'],
    en: 'A mutual fund pools money from many investors and invests it in a portfolio under a fund manager. The fund value changes with the market and is not fixed.',
    bn: 'মিউচুয়াল ফান্ড অনেক বিনিয়োগকারীর অর্থ একত্র করে একজন ফান্ড ম্যানেজারের অধীনে বিনিয়োগ করে। ফান্ডের মূল্য বাজারের সাথে বদলায়, স্থির থাকে না।',
  },
  {
    term: 'amc',
    aliases: ['asset management company', 'fund manager company'],
    en: 'An Asset Management Company (AMC) is the company that manages a mutual fund and employs its fund manager.',
    bn: 'অ্যাসেট ম্যানেজমেন্ট কোম্পানি (AMC) হলো যে কোম্পানি মিউচুয়াল ফান্ড পরিচালনা করে এবং ফান্ড ম্যানেজার নিয়োগ করে।',
  },
];

export function findGlossaryEntries(message) {
  const text = message.toLowerCase();
  return GLOSSARY.filter((entry) => [entry.term, ...entry.aliases].some((alias) => text.includes(alias)));
}

export const DISCLAIMER =
  'FundBridge is an academic prototype. This answer is educational information, not financial, legal or regulatory advice. All platform investments are simulated.';

export const ABSTAIN = {
  en: 'I do not have enough verified information to answer that. I can only explain fund or campaign data stored in FundBridge and content from uploaded documents. Please open the fund or campaign page, or upload a document, then ask again.',
  bn: 'এই প্রশ্নের উত্তর দেওয়ার জন্য আমার যথেষ্ট যাচাই করা তথ্য নেই। আমি শুধু FundBridge-এ সংরক্ষিত ফান্ড বা ক্যাম্পেইন তথ্য এবং আপলোড করা নথির বিষয় ব্যাখ্যা করতে পারি। ফান্ড বা ক্যাম্পেইন পেজ খুলুন অথবা নথি আপলোড করে আবার জিজ্ঞাসা করুন।',
};
