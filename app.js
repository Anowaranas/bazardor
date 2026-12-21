(function () {
  'use strict';

  var RAW_BASE = 'https://raw.githubusercontent.com/Anowaranas/bazardor/main/';
  var STORAGE = {
    theme: 'bazardor_theme',
    lang: 'bazardor_lang',
    legacyLang: 'workspace/bazardor_lang',
    pins: 'bazardor_pins',
    list: 'bazardor_list',
    mode: 'bazardor_mode',
  };

  var BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var I18N = {
    bn: {
      page_title: 'বাজার দর — আজকের খুচরা ও পাইকারি বাজারদর',
      skip_link: 'মূল কনটেন্টে যান',
      brand_title: 'বাজার দর',
      brand_sub: 'প্রতিদিনের বাজারদর • সরকারি তালিকা থেকে আপডেট',
      list_btn: 'ফর্দ',
      theme_dark: '🌙 ডার্ক',
      theme_light: '☀️ লাইট',
      nav_home: 'হোম',
      nav_prices: 'আজকের দর',
      nav_features: 'সুবিধাসমূহ',
      nav_privacy: 'প্রাইভেসি',
      nav_contact: 'যোগাযোগ',
      nav_portfolio: '👤 পোর্টফোলিও',
      hero_chip: 'ঢাকার প্রতিদিনের খুচরা ও পাইকারি বাজারদর',
      hero_title: 'বাজারে যাওয়ার আগেই আজকের দর জেনে নিন',
      hero_desc: 'কৃষি বিপণন অধিদপ্তর (DAM) প্রকাশিত ঢাকা মহানগরীর দৈনিক বাজারদর তালিকা থেকে সরাসরি আপডেট — চাল, ডাল, তেল, সবজি, মাছ, মাংস ও ডিমের খুচরা ও পাইকারি দর এক জায়গায়।',
      cta_sub: 'সরকারি তালিকা থেকে',
      cta_main: 'আজকের দর দেখুন',
      cta_privacy: 'প্রাইভেসি নীতি',
      preview_title: 'আজকের খুচরা বাজারদর প্রিভিউ',
      preview_loading: 'লোড হচ্ছে…',
      kpi_potato: 'আলু (প্রতি কেজি)',
      kpi_onion: 'পেঁয়াজ দেশী (প্রতি কেজি)',
      kpi_oil: 'সয়াবিন তেল খোলা (প্রতি লিটার)',
      kpi_egg: 'ডিম ফার্ম (প্রতিটি)',
      pill_rice: '🍚 চাল স্বর্ণা (মোটা)',
      pill_dal: '🫘 মসুর ডাল (মোটা)',
      prices_heading: 'আজকের বাজারদর — পুরো তালিকা ও তুলনা',
      egg_title: 'ডিমের পাইকারি দর — তেজগাঁও সমিতি',
      egg_red: 'লাল ডিম',
      egg_white: 'সাদা ডিম',
      egg_per_sho: 'প্রতি ১০০টি (শ)',
      egg_per_piece: 'প্রতিটি',
      prices_loading: 'বাজারদর লোড হচ্ছে…',
      prices_fetching: '⏳ আজকের দর আনা হচ্ছে…',
      prices_src: 'উৎস: কৃষি বিপণন অধিদপ্তর (DAM) • ঢাকা মহানগরী',
      share_btn: '🔗 শেয়ার করুন',
      share_title: 'বাজার দর — আজকের খুচরা ও পাইকারি বাজারদর',
      share_copied: 'লিঙ্ক কপি করা হয়েছে!',
      fresh_today: '✅ এটি আজকের সর্বশেষ তালিকা',
      fresh_latest: 'ℹ️ এটি সর্বশেষ প্রকাশিত তালিকা',
      fresh_updated: 'হালনাগাদ:',
      result_count: 'টি পণ্য দেখানো হচ্ছে',
      prices_error: 'দুঃখিত, এই মুহূর্তে দর লোড করা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
      tab_retail: '🏪 খুচরা দর',
      tab_wholesale: '🚚 পাইকারি দর',
      tab_retail_sub: 'দোকান থেকে কেনার দর',
      tab_wholesale_sub: 'বড় পরিমাণে কেনাবেচার দর',
      mode_retail_note: '🏪 এখন খুচরা দরের তালিকা দেখছেন — ভোক্তা পর্যায়ে দোকান থেকে কেনার দর। পাইকারি দর দেখতে উপরের পাইকারি ট্যাব চাপুন।',
      mode_wholesale_note: '🚚 এখন পাইকারি দরের তালিকা দেখছেন — বড় পরিমাণে ব্যবসায়ীদের কেনাবেচার দর। খুচরা দর দেখতে উপরের খুচরা ট্যাব চাপুন।',
      mode_retail_short: 'খুচরা দরে',
      mode_wholesale_short: 'পাইকারি দরে',
      no_data: 'তথ্য নেই',
      search_ph: '🔍 পণ্য খুঁজুন — যেমন: চাল, পেঁয়াজ, alu, egg…',
      sort_default: 'ক্রম: ডিফল্ট',
      sort_price_asc: 'দাম: কম → বেশি',
      sort_price_desc: 'দাম: বেশি → কম',
      sort_chg_desc: 'বেশি বেড়েছে ▲',
      sort_chg_asc: 'বেশি কমেছে ▼',
      filter_all: 'সব',
      filter_up: '▲ বেড়েছে',
      filter_down: '▼ কমেছে',
      filter_flat: '— সাবেক',
      filter_pinned: '★ পিন করা',
      list_hint: 'যেকোনো পণ্যে ক্লিক করে গত কয়েকদিনের দামের গ্রাফ ও খুচরা-পাইকারি পার্থক্য দেখুন।',
      empty_items: 'কোনো পণ্য পাওয়া যায়নি 😔',
      empty_pinned: 'এখনো কোনো পণ্য পিন করেননি। যেকোনো পণ্যের পাশে ☆ চাপুন।',
      sum_total: 'মোট পণ্য',
      sum_up: 'বেড়েছে',
      sum_down: 'কমেছে',
      sum_flat: 'অপরিবর্তিত',
      chg_up: '▲ বেড়েছে',
      chg_down: '▼ কমেছে',
      chg_flat: '— সাবেক',
      other_retail: 'খুচরা',
      other_wholesale: 'পাইকারি',
      spread_label: 'পার্থক্য',
      history_label: 'দামের প্রবণতা',
      history_low: 'সর্বনিম্ন গড়',
      history_high: 'সর্বোচ্চ গড়',
      history_loading: 'ইতিহাস লোড হচ্ছে…',
      history_none: 'তুলনামূলক ইতিহাস এখনো পর্যাপ্ত নেই।',
      features_heading: 'ওয়েবসাইটের মূল সুবিধাসমূহ',
      feat1_t: 'প্রতিদিনের আপডেট',
      feat1_d: 'কৃষি বিপণন অধিদপ্তরের (DAM) দৈনিক বাজারদর তালিকা থেকে সরাসরি প্রতিদিনের হালনাগাদ দর।',
      feat2_t: 'খুচরা ও পাইকারি তুলনা',
      feat2_d: 'খুচরা ও পাইকারি — দুই তালিকাই পাশাপাশি ও পার্থক্যসহ, যাতে ক্রেতা ও ব্যবসায়ী দুজনেই তুলনা করতে পারেন।',
      feat3_t: 'দামের ইতিহাস ও ট্রেন্ড',
      feat3_d: 'আগের দিনের পরিবর্তন ছাড়াও সাম্প্রতিক দিনের দামের গ্রাফ দেখে সহজেই বুঝে নিন বাজারের গতি।',
      feat4_t: 'বাজারের ফর্দ ও বাজেট',
      feat4_d: 'দরকারি পণ্য পিন করে রাখুন, ফর্দ বানান এবং আনুমানিক বাজার খরচের হিসাব মুহূর্তেই দেখুন।',
      feat5_t: 'সম্পূর্ণ ফ্রি',
      feat5_d: 'কোনো অ্যাকাউন্ট বা সাইন-আপ লাগে না — খুললেই আজকের বাজারদর, সব ডেটা আপনার ব্রাউজারেই থাকে।',
      feat6_t: 'হালকা, দ্রুত ও অফলাইন',
      feat6_d: 'সার্ভিস ওয়ার্কারের মাধ্যমে কম ডেটায় দ্রুত লোড হয় এবং অফলাইনেও সর্বশেষ সংরক্ষিত দর দেখা যায়।',
      privacy_heading: 'গোপনীয়তা নীতি (Privacy Policy)',
      privacy_meta: '<strong>ওয়েবসাইট:</strong> বাজার দর (Bazar Dor) • <strong>সাল:</strong> ২০২৬',
      priv1_t: '১. সংগৃহীত তথ্য',
      priv1_d: 'এই ওয়েবসাইট ব্যবহারকারীর <strong>কোনো ব্যক্তিগত তথ্য সংগ্রহ করে না</strong>। এখানে কোনো অ্যাকাউন্ট তৈরি করতে হয় না; নাম, ফোন নম্বর, ইমেইল, অবস্থান বা অন্য কোনো ব্যক্তিগত তথ্য চাওয়া হয় না এবং সংরক্ষণও করা হয় না। পিন করা পণ্য, বাজারের ফর্দ ও থিম/ভাষার পছন্দ শুধু আপনার ডিভাইসের <code>localStorage</code>-এ থাকে।',
      priv2_t: '২. ইন্টারনেট ব্যবহার',
      priv2_d: 'ওয়েবসাইটটি শুধুমাত্র সর্বশেষ বাজারদরের তালিকা (একটি পাবলিক ডেটা ফাইল) আনতে ইন্টারনেট ব্যবহার করে। এই প্রক্রিয়ায় ব্যবহারকারীর কোনো তথ্য সার্ভারে পাঠানো হয় না।',
      priv3_t: '৩. বিজ্ঞাপন ও ওয়েব অ্যানালিটিক্স',
      priv3_d: 'এই <strong>ওয়েবসাইটে</strong> কোনো বিজ্ঞাপন নেই। তবে ভিজিটর সংখ্যা বোঝার জন্য সাধারণ Google Analytics (<code>G-75L9Z9691P</code>) ব্যবহৃত হয় — এতে কোনো ব্যক্তিগত পরিচয় সংরক্ষণ করা হয় না।',
      priv4_t: '৪. সম্পূর্ণ নীতি',
      priv4_d: 'সম্পূর্ণ গোপনীয়তা নীতি পড়ুন:',
      faq_heading: 'সাধারণ জিজ্ঞাসা',
      faq1_q: 'দরগুলো কোথা থেকে আসে?',
      faq1_a: 'কৃষি বিপণন অধিদপ্তর (DAM) প্রকাশিত ঢাকা মহানগরীর সরকারি দৈনিক বাজারদর তালিকা থেকে — কোনো অনুমান বা নিজস্ব দর নয়।',
      faq2_q: 'বাজারদর কখন আপডেট হয়?',
      faq2_a: 'প্রতিদিন — সরকারি দৈনিক তালিকা প্রকাশের পর ওয়েবসাইটে নতুন দর হালনাগাদ হয়।',
      faq3_q: 'খুচরা ও পাইকারি দরের পার্থক্য কী?',
      faq3_a: 'খুচরা দর হলো ভোক্তা পর্যায়ে দোকান থেকে কেনার দর; পাইকারি দর হলো বড় পরিমাণে ব্যবসায়ীদের কেনাবেচার দর, যা সাধারণত খুচরার চেয়ে কম হয়।',
      faq4_q: 'দোকানের দামের সঙ্গে দর মিল না-ও থাকতে পারে কেন?',
      faq4_a: 'সরকারি তালিকাটি ঢাকা মহানগরীর দৈনিক গড় দর। এলাকা, দোকান ও পণ্যের মানভেদে স্থানীয় দোকানের দামে সামান্য পার্থক্য থাকতে পারে।',
      faq5_q: 'ওয়েবসাইটটি কি সত্যিই ফ্রি?',
      faq5_a: 'হ্যাঁ, সম্পূর্ণ ফ্রি। কোনো অ্যাকাউন্ট বা সাইন-আপ লাগে না — ওয়েবসাইট খুললেই আজকের বাজারদর।',
      contact_title: 'সহযোগিতা বা পরামর্শের জন্য যোগাযোগ করুন',
      contact_email_label: 'ইমেইল:',
      contact_btn: 'ইমেইল পাঠান',
      footer_copy: '© ২০২৬ বাজার দর (Bazar Dor)',
      footer_privacy: 'প্রাইভেসি নীতি',
      footer_src: 'দর: কৃষি বিপণন অধিদপ্তর (DAM)',
      notice_tag: 'নোটিশ',
      notice_text: 'এই ওয়েবসাইটের দর কৃষি বিপণন অধিদপ্তর (DAM) প্রকাশিত ঢাকা মহানগরীর দৈনিক বাজারদর তালিকা থেকে হালনাগাদ হয়।',
      footer_src_full: 'তথ্যসূত্র: কৃষি বিপণন অধিদপ্তর (DAM) প্রকাশিত ঢাকা মহানগরীর দৈনিক বাজারদর তালিকা। ডিমের পাইকারি দর: তেজগাঁও সমিতি।',
      footer_disclaimer: 'বাজার দর একটি ব্যক্তিগত উদ্যোগের ওয়েবসাইট — এটি কোনো সরকারি ওয়েবসাইট নয়।',
      footer_maker: 'নির্মাতা: আনোয়ার হোসেন — পোর্টফোলিও দেখুন',
      drawer_title: '📝 বাজারের ফর্দ',
      drawer_est: 'আনুমানিক মোট খরচ',
      drawer_copy: 'কপি করুন',
      drawer_clear: 'সব মুছুন',
      drawer_empty: 'আপনার বাজারের ফর্দ খালি। যেকোনো পণ্যের পাশে + চেপে যোগ করুন।',
      toast_added: 'ফর্দে যোগ হয়েছে',
      toast_removed: 'ফর্দ থেকে সরানো হয়েছে',
      toast_pinned: 'পিন করা হয়েছে',
      toast_unpinned: 'আনপিন করা হয়েছে',
      toast_copied: 'ফর্দ কপি করা হয়েছে!',
      toast_copy_fail: 'কপি করা যায়নি',
      toast_cleared: 'ফর্দ পরিষ্কার করা হয়েছে',
      all_cat: 'সব',
      pin_aria: 'পিন করুন',
      add_aria: 'ফর্দে যোগ করুন',
    },
    en: {
      page_title: 'Bazar Dor — Daily Retail & Wholesale Market Prices',
      skip_link: 'Skip to main content',
      brand_title: 'Bazar Dor',
      brand_sub: 'Daily market prices • Updated from official DAM list',
      list_btn: 'List',
      theme_dark: '🌙 Dark',
      theme_light: '☀️ Light',
      nav_home: 'Home',
      nav_prices: 'Prices',
      nav_features: 'Features',
      nav_privacy: 'Privacy',
      nav_contact: 'Contact',
      nav_portfolio: '👤 Portfolio',
      hero_chip: 'Daily retail & wholesale prices of Dhaka',
      hero_title: "Know today's prices before you go to the market",
      hero_desc: 'Updated daily from the official Department of Agricultural Marketing (DAM) list for Dhaka Metropolitan — rice, lentils, oil, vegetables, fish, meat, and eggs in one place.',
      cta_sub: 'From official data',
      cta_main: "View Today's Prices",
      cta_privacy: 'Privacy Policy',
      preview_title: "Today's Retail Price Preview",
      preview_loading: 'Loading…',
      kpi_potato: 'Potato (per kg)',
      kpi_onion: 'Local Onion (per kg)',
      kpi_oil: 'Loose Soybean Oil (per L)',
      kpi_egg: 'Farm Egg (each)',
      pill_rice: '🍚 Swarna Rice (coarse)',
      pill_dal: '🫘 Masoor Dal (coarse)',
      prices_heading: "Today's Market Prices — Full List & Comparison",
      egg_title: 'Wholesale Egg Rates — Tejgaon Samity',
      egg_red: 'Brown Egg',
      egg_white: 'White Egg',
      egg_per_sho: 'per 100 pcs',
      egg_per_piece: 'each',
      prices_loading: 'Loading market prices…',
      prices_fetching: '⏳ Fetching latest prices…',
      prices_src: 'Source: Dept. of Agricultural Marketing (DAM) • Dhaka Metro',
      share_btn: '🔗 Share',
      share_title: 'Bazar Dor — Daily Retail & Wholesale Prices',
      share_copied: 'Link copied!',
      fresh_today: '✅ This is today\'s latest list',
      fresh_latest: 'ℹ️ This is the latest published list',
      fresh_updated: 'Updated:',
      result_count: ' items shown',
      prices_error: 'Sorry, prices could not be loaded right now. Please check your connection and try again.',
      tab_retail: '🏪 Retail',
      tab_wholesale: '🚚 Wholesale',
      tab_retail_sub: 'Consumer shop prices',
      tab_wholesale_sub: 'Bulk trader prices',
      mode_retail_note: '🏪 You are viewing the retail price list — consumer shop prices. Tap the Wholesale tab above for wholesale rates.',
      mode_wholesale_note: '🚚 You are viewing the wholesale price list — bulk trader rates. Tap the Retail tab above for retail prices.',
      mode_retail_short: 'at retail prices',
      mode_wholesale_short: 'at wholesale prices',
      no_data: 'No data',
      search_ph: '🔍 Search items — e.g. rice, onion, alu, egg…',
      sort_default: 'Sort: Default',
      sort_price_asc: 'Price: Low → High',
      sort_price_desc: 'Price: High → Low',
      sort_chg_desc: 'Top Gainers ▲',
      sort_chg_asc: 'Top Drops ▼',
      filter_all: 'All',
      filter_up: '▲ Up',
      filter_down: '▼ Down',
      filter_flat: '— Steady',
      filter_pinned: '★ Pinned',
      list_hint: 'Click any item to view its recent price trend chart and retail vs wholesale spread.',
      empty_items: 'No matching items found 😔',
      empty_pinned: 'No pinned items yet. Tap ☆ next to any item to pin it.',
      sum_total: 'Items',
      sum_up: 'Up',
      sum_down: 'Down',
      sum_flat: 'Steady',
      chg_up: '▲ Up',
      chg_down: '▼ Down',
      chg_flat: '— Steady',
      other_retail: 'Retail',
      other_wholesale: 'Wholesale',
      spread_label: 'Spread',
      history_label: 'Price Trend',
      history_low: 'Lowest Avg',
      history_high: 'Highest Avg',
      history_loading: 'Loading history…',
      history_none: 'Not enough historical points yet.',
      features_heading: 'Key Features',
      feat1_t: 'Daily Updates',
      feat1_d: 'Fresh daily prices directly from the official Department of Agricultural Marketing (DAM) list.',
      feat2_t: 'Retail & Wholesale Spread',
      feat2_d: 'Compare retail and wholesale rates side-by-side with exact spreads for both shoppers and traders.',
      feat3_t: 'Price History & Trends',
      feat3_d: 'See recent day-by-day SVG trend charts alongside daily percentage changes.',
      feat4_t: 'Shopping List & Budget',
      feat4_d: 'Pin staples, build a shopping list, and instantly estimate your total market budget.',
      feat5_t: 'Completely Free',
      feat5_d: 'No account or sign-up needed — all your pins and lists stay locally in your browser.',
      feat6_t: 'Light, Fast & Offline',
      feat6_d: 'Service worker caching keeps static assets snappy and last saved prices available offline.',
      privacy_heading: 'Privacy Policy',
      privacy_meta: '<strong>Website:</strong> Bazar Dor • <strong>Year:</strong> 2026',
      priv1_t: '1. Data Collected',
      priv1_d: 'This website collects <strong>no personal data</strong>. No account is required; no name, phone, email, or location is requested. Pinned items, shopping list, and theme/language preferences stay solely in your device <code>localStorage</code>.',
      priv2_t: '2. Internet Usage',
      priv2_d: 'Internet access is only used to download the latest public market price JSON files. No personal information is uploaded.',
      priv3_t: '3. Ads & Web Analytics',
      priv3_d: 'This <strong>website</strong> has no ads. It uses basic Google Analytics (<code>G-75L9Z9691P</code>) solely for aggregate visitor counts — no personal identity is stored.',
      priv4_t: '4. Full Policy',
      priv4_d: 'Read the full privacy policy:',
      faq_heading: 'Frequently Asked Questions',
      faq1_q: 'Where do the prices come from?',
      faq1_a: 'From the official daily market price list published by the Department of Agricultural Marketing (DAM) for Dhaka Metropolitan.',
      faq2_q: 'When are the prices updated?',
      faq2_a: 'Daily — as soon as the official government price list is published.',
      faq3_q: 'What is the difference between retail and wholesale prices?',
      faq3_a: 'Retail is the consumer shop price; wholesale is the bulk trader price, which is usually lower than retail.',
      faq4_q: 'Why might shop prices differ from the listed prices?',
      faq4_a: 'The official list reflects daily averages for Dhaka Metropolitan. Local shop prices may vary slightly by area and quality.',
      faq5_q: 'Is the website really free?',
      faq5_a: 'Yes, completely free. No account or sign-up required.',
      contact_title: 'Contact us for help or suggestions',
      contact_email_label: 'Email:',
      contact_btn: 'Send Email',
      footer_copy: '© 2026 Bazar Dor',
      footer_privacy: 'Privacy Policy',
      footer_src: 'Data: Dept. of Agricultural Marketing (DAM)',
      notice_tag: 'Notice',
      notice_text: 'Prices on this website are updated from the daily market price list of Dhaka city published by the Department of Agricultural Marketing (DAM).',
      footer_src_full: 'Source: Daily market price list of Dhaka city published by the Department of Agricultural Marketing (DAM). Wholesale egg rates: Tejgaon Samity.',
      footer_disclaimer: 'Bazar Dor is a privately run website — it is not a government website.',
      footer_maker: 'Built by Anuwar Hossen — View Portfolio',
      drawer_title: '📝 Shopping List',
      drawer_est: 'Estimated Total',
      drawer_copy: 'Copy',
      drawer_clear: 'Clear All',
      drawer_empty: 'Your shopping list is empty. Tap + on any item to add it.',
      toast_added: 'Added to list',
      toast_removed: 'Removed from list',
      toast_pinned: 'Pinned item',
      toast_unpinned: 'Unpinned item',
      toast_copied: 'List copied!',
      toast_copy_fail: 'Could not copy list',
      toast_cleared: 'Shopping list cleared',
      all_cat: 'All',
      pin_aria: 'Pin item',
      add_aria: 'Add to shopping list',
    },
  };

  var CAT_EN = {
    'সব': 'All',
    'চাল': 'Rice',
    'আটা-ময়দা': 'Flour',
    'ডাল': 'Lentils',
    'তেল': 'Oil',
    'চিনি': 'Sugar',
    'মসলা': 'Spices',
    'সবজি': 'Vegetables',
    'মাছ': 'Fish',
    'মাংস': 'Meat',
    'ডিম': 'Eggs',
    'ফল': 'Fruits',
    'অন্যান্য': 'Other',
  };

  var UNIT_EN = {
    'প্রতি কেজি': 'per kg',
    'প্রতি লিটার': 'per L',
    'প্রতিটি': 'each',
    'প্রতি ৪টি': 'per 4 pcs',
    'প্রতি হালি': 'per 4 pcs',
    'প্রতি ডজন': 'per dozen',
  };

  // Search aliases: English/Banglish tokens -> canonical Bengali substring
  var SEARCH_ALIASES = {
    chal: 'চাল', rice: 'চাল', swarna: 'স্বর্ণা', pajam: 'পাজাম', miniket: 'জিরাশাইল', katari: 'কাটারি', chinigura: 'সুগন্ধী', polao: 'সুগন্ধী',
    ata: 'আটা', flour: 'আটা', atta: 'আটা',
    dal: 'ডাল', lentil: 'ডাল', masoor: 'মসুর', mosur: 'মসুর', mung: 'মুগ', moog: 'মুগ', chola: 'ছোলা', chickpea: 'ছোলা',
    tel: 'তেল', oil: 'তেল', soybean: 'সয়াবিন', soyabin: 'সয়াবিন', palm: 'পাম', mustard: 'সরিষা', sorisha: 'সরিষা',
    cini: 'চিনি', chini: 'চিনি', sugar: 'চিনি',
    peyaj: 'পেঁয়াজ', peyaz: 'পেঁয়াজ', onion: 'পেঁয়াজ', piaj: 'পেঁয়াজ',
    rosun: 'রসুন', roshun: 'রসুন', garlic: 'রসুন',
    ada: 'আদা', ginger: 'আদা',
    morich: 'মরিচ', chili: 'মরিচ', chilli: 'মরিচ', pepper: 'মরিচ',
    alu: 'আলু', aloo: 'আলু', potato: 'আলু',
    begun: 'বেগুন', eggplant: 'বেগুন', brinjal: 'বেগুন',
    pepe: 'পেঁপে', papaya: 'পেঁপে',
    kumra: 'কুমড়া', pumpkin: 'কুমড়া',
    lau: 'লাউ', gourd: 'লাউ',
    shosa: 'শসা', sosa: 'শসা', cucumber: 'শসা',
    mach: 'মাছ', fish: 'মাছ', rui: 'রুই', rohu: 'রুই', katla: 'কাতল', katal: 'কাতল', pangas: 'পাঙ্গাস', tilapia: 'তেলাপিয়া', telapia: 'তেলাপিয়া',
    mangsho: 'মাংস', meat: 'মাংস', murgi: 'মুরগি', chicken: 'মুরগি', broiler: 'ব্রয়লার', sonali: 'সোনালী', beef: 'গরু', goru: 'গরু', mutton: 'ছাগল', khasi: 'ছাগল', goat: 'ছাগল',
    dim: 'ডিম', egg: 'ডিম', eggs: 'ডিম',
    kola: 'কলা', banana: 'কলা',
  };

  // Canonical key generator for matching items across historical snapshots
  var KEY_RULES = [
    ['rice_swarna', ['স্বর্ণা', 'স্বর্না', 'গুটি']],
    ['rice_pajam', ['পাজাম', 'পাইজাম']],
    ['rice_zira', ['জিরাশাইল', 'কাটারি']],
    ['rice_aromatic', ['সুগন্ধী', 'সুগন্ধি']],
    ['flour', ['আটা']],
    ['dal_masoor', ['মসুর']],
    ['dal_mung', ['মুগ']],
    ['dal_chola', ['ছোলা']],
    ['oil_soy_bottle', ['বোতল']],
    ['oil_soy_loose', ['সয়াবিন']],
    ['oil_palm', ['পাম']],
    ['oil_mustard', ['সরিষা']],
    ['sugar', ['চিনি']],
    ['onion_murikata', ['মুড়িকাঁটা']],
    ['onion_local', ['পেঁয়াজ']],
    ['garlic_china', ['চায়না', 'চাইনা']],
    ['garlic_local', ['রসুন']],
    ['ginger', ['আদা']],
    ['chili', ['মরিচ']],
    ['potato', ['আলু']],
    ['eggplant', ['বেগুন']],
    ['papaya', ['পেঁপে']],
    ['pumpkin', ['কুমড়া']],
    ['gourd', ['লাউ']],
    ['cucumber', ['শসা']],
    ['fish_rui', ['রুই']],
    ['fish_katla', ['কাতল']],
    ['fish_pangas', ['পাঙ্গাস', 'পাংগাস']],
    ['fish_tilapia', ['তেলাপিয়া']],
    ['chicken_hybrid', ['হাইব্রিড']],
    ['chicken_broiler', ['ব্রয়লার']],
    ['chicken_sonali', ['সোনালী', 'সোনালি', 'কক']],
    ['beef', ['গরু']],
    ['mutton', ['ছাগল', 'খাসি']],
    ['egg', ['ডিম']],
    ['banana', ['কলা']],
  ];

  var ITEM_EN = {
    rice_swarna: 'Swarna Rice (Coarse)',
    rice_pajam: 'Pajam / BRRI 28–29 Rice (Medium)',
    rice_zira: 'Zirashail / Katari Rice (Fine)',
    rice_aromatic: 'BRRI Dhan 34 Rice (Aromatic)',
    flour: 'Flour (Loose)',
    dal_masoor: 'Masoor Dal (Coarse)',
    dal_mung: 'Mung Dal (Coarse)',
    dal_chola: 'Chickpeas (Chola)',
    oil_soy_loose: 'Soybean Oil (Loose)',
    oil_palm: 'Palm Oil (Loose)',
    oil_soy_bottle: 'Soybean Oil (1L Bottle)',
    oil_mustard: 'Mustard Oil (Loose)',
    sugar: 'Sugar (Imported, Loose)',
    onion_local: 'Onion (Local)',
    onion_murikata: 'Onion (Murikata)',
    garlic_local: 'Garlic (Local)',
    garlic_china: 'Garlic (China)',
    ginger: 'Ginger (Imported)',
    chili: 'Green Chili',
    potato: 'Potato',
    eggplant: 'Eggplant (Brinjal)',
    papaya: 'Green Papaya',
    pumpkin: 'Sweet Pumpkin',
    gourd: 'Bottle Gourd (Lau)',
    cucumber: 'Cucumber',
    fish_rui: 'Rui Fish (Farmed)',
    fish_katla: 'Katla Fish (Farmed)',
    fish_pangas: 'Pangas Fish (Farmed)',
    fish_tilapia: 'Tilapia Fish (Farmed)',
    chicken_broiler: 'Broiler Chicken',
    chicken_sonali: 'Cock / Sonali Chicken',
    chicken_hybrid: 'Sonali Hybrid Chicken',
    beef: 'Beef',
    mutton: 'Mutton (Goat)',
    egg: 'Farm Egg (White/Brown)',
    banana: 'Banana (Sagar)',
  };

  var state = {
    lang: 'bn',
    data: null,
    eggData: null,
    history: [], // [{ date, retail: { key: {min,max,avg} }, wholesale: { key: {min,max,avg} } }]
    historyLoaded: false,
    mode: initialMode(),
    cat: 'সব',
    chgFilter: 'all',
    sort: 'default',
    query: '',
    expandedKey: null,
    pins: readJson(STORAGE.pins, []),
    list: readJson(STORAGE.list, []), // [{ key, qty, done }]
  };

  function initialMode() {
    try {
      var q = new URLSearchParams(window.location.search).get('mode');
      if (q === 'wholesale' || q === 'retail') return q;
      var saved = localStorage.getItem(STORAGE.mode);
      if (saved === 'wholesale' || saved === 'retail') return saved;
    } catch {}
    return 'retail';
  }

  function modeShort() {
    return t(state.mode === 'retail' ? 'mode_retail_short' : 'mode_wholesale_short');
  }

  function updateModeUI() {
    var m = state.mode;
    var tr = document.getElementById('tabRetail');
    var tw = document.getElementById('tabWholesale');
    if (tr && tw) {
      tr.classList.toggle('active', m === 'retail');
      tw.classList.toggle('active', m === 'wholesale');
      tr.setAttribute('aria-selected', m === 'retail' ? 'true' : 'false');
      tw.setAttribute('aria-selected', m === 'wholesale' ? 'true' : 'false');
    }
    var list = document.getElementById('priceList');
    if (list) list.setAttribute('aria-labelledby', m === 'retail' ? 'tabRetail' : 'tabWholesale');
    var note = document.getElementById('modeNote');
    if (note) note.textContent = t(m === 'retail' ? 'mode_retail_note' : 'mode_wholesale_note');
    var title = document.getElementById('drawerTitle');
    if (title) title.textContent = t('drawer_title') + ' — ' + modeShort();
    var est = document.getElementById('drawerEstLabel');
    if (est) est.textContent = t('drawer_est') + ' (' + modeShort() + ')';
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toBnDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[+d]; });
  }

  function fmtNum(n) {
    var v = (Math.round(n * 100) / 100).toString();
    return state.lang === 'bn' ? toBnDigits(v) : v;
  }

  function fmtPriceRange(min, max) {
    if (min === max) return '৳ ' + fmtNum(min);
    return '৳ ' + fmtNum(min) + '–' + fmtNum(max);
  }

  function fmtShortDate(iso) {
    if (!iso || iso.length < 10) return iso || '';
    var parts = iso.split('-');
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (state.lang === 'en') return d + ' ' + (MONTHS_EN[m - 1] || '');
    return toBnDigits(d) + '/' + toBnDigits(m);
  }

  function normBn(s) {
    return String(s || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/দেশী/g, 'দেশি')
      .replace(/আমদানীকৃত/g, 'আমদানিকৃত')
      .replace(/মুরগী/g, 'মুরগি')
      .replace(/স্বর্না/g, 'স্বর্ণা')
      .replace(/সোনালি/g, 'সোনালী')
      .replace(/পেঁয়াজ|পেয়াজ/g, 'পেঁয়াজ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function itemKey(name) {
    var n = normBn(name);
    for (var i = 0; i < KEY_RULES.length; i++) {
      var rule = KEY_RULES[i];
      for (var j = 0; j < rule[1].length; j++) {
        if (n.indexOf(normBn(rule[1][j])) !== -1) return rule[0];
      }
    }
    return 'raw:' + n;
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.bn[key] || key;
  }

  function catLabel(c) {
    if (state.lang === 'en') return CAT_EN[c] || c;
    return c;
  }

  function unitLabel(u) {
    if (state.lang === 'en') return UNIT_EN[u] || u;
    return u;
  }

  function itemLabel(it) {
    if (!it) return '';
    if (state.lang === 'en') {
      var k = itemKey(it.name);
      if (ITEM_EN[k]) return ITEM_EN[k];
    }
    return it.name;
  }

  function fetchJsonWithFallback(relPath) {
    return fetch(relPath, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('rel fail'); return r.json(); })
      .catch(function () {
        return fetch(RAW_BASE + relPath.replace(/^\.\//, ''), { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error('raw fail'); return r.json(); });
      });
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  // ---- Theme ----
  function applyTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    var meta = document.getElementById('themeColorMeta');
    if (meta) meta.setAttribute('content', isDark ? '#0D1526' : '#0B6B4F');
    var themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.textContent = isDark ? t('theme_light') : t('theme_dark');
  }

  function initTheme() {
    var saved = localStorage.getItem(STORAGE.theme);
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved ? saved === 'dark' : prefersDark);
    document.getElementById('themeBtn').addEventListener('click', function () {
      var next = !document.body.classList.contains('dark');
      localStorage.setItem(STORAGE.theme, next ? 'dark' : 'light');
      applyTheme(next);
    });
  }

  // ---- i18n ----
  function applyLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'bn';
    document.documentElement.lang = state.lang;
    document.title = t('page_title');
    localStorage.setItem(STORAGE.lang, state.lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (I18N[state.lang][k]) el.textContent = I18N[state.lang][k];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (I18N[state.lang][k]) el.innerHTML = I18N[state.lang][k];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-placeholder');
      if (I18N[state.lang][k]) el.setAttribute('placeholder', I18N[state.lang][k]);
    });

    document.getElementById('langToggle').textContent = state.lang === 'en' ? 'বাংলা' : 'EN';
    updateModeUI();
    applyTheme(document.body.classList.contains('dark'));
    renderPreview();
    renderEggRates();
    renderPricesDate();
    render();
    renderDrawer();
  }

  function initLang() {
    var saved = localStorage.getItem(STORAGE.lang);
    if (!saved) {
      var legacy = localStorage.getItem(STORAGE.legacyLang);
      if (legacy === 'en' || legacy === 'bn') {
        saved = legacy;
        localStorage.setItem(STORAGE.lang, legacy);
        localStorage.removeItem(STORAGE.legacyLang);
      }
    }
    applyLang(saved || 'bn');
    document.getElementById('langToggle').addEventListener('click', function () {
      applyLang(state.lang === 'en' ? 'bn' : 'en');
    });
  }

  // ---- Preview card (dynamic from prices.json) ----
  function renderPreview() {
    if (!state.data) return;
    var retailMap = {};
    (state.data.retail || []).forEach(function (it) { retailMap[itemKey(it.name)] = it; });

    var dateEl = document.getElementById('previewDate');
    if (dateEl) dateEl.textContent = state.lang === 'en' ? state.data.date : (state.data.dateBn || state.data.date);

    var slots = {
      potato: retailMap.potato,
      onion: retailMap.onion_local,
      oil: retailMap.oil_soy_loose,
      egg: retailMap.egg,
      rice: retailMap.rice_swarna,
      dal: retailMap.dal_masoor,
    };
    Object.keys(slots).forEach(function (slot) {
      var el = document.querySelector('[data-preview="' + slot + '"]');
      if (el && slots[slot]) el.textContent = fmtPriceRange(slots[slot].min, slots[slot].max);
    });
  }

  // ---- Egg Rates banner ----
  function renderEggRates() {
    var banner = document.getElementById('eggBanner');
    if (!banner || !state.eggData) return;
    var e = state.eggData;
    banner.hidden = false;
    document.getElementById('eggMeta').textContent = state.lang === 'en'
      ? 'Wholesale reference rates (Tejgaon Samity)'
      : (e.source || 'তেজগাঁও সমিতি (পাইকারি দর)');
    document.getElementById('eggDateBadge').textContent = state.lang === 'en'
      ? (e.date || '')
      : (e.dateBn || e.date || '');

    var grid = document.getElementById('eggGrid');
    var cards = [
      { label: t('egg_red'), data: e.lal, icon: '🟤' },
      { label: t('egg_white'), data: e.sada, icon: '⚪' },
    ];
    grid.innerHTML = cards.map(function (c) {
      if (!c.data) return '';
      return '<div class="egg-stat">' +
        '<div><div class="egg-stat-label">' + c.icon + ' ' + escapeHtml(c.label) + '</div>' +
        '<div class="egg-stat-sub">' + escapeHtml(t('egg_per_sho')) + '</div></div>' +
        '<div class="egg-stat-price"><strong>৳ ' + fmtNum(c.data.perSho) + '</strong>' +
        '<small>৳ ' + fmtNum(c.data.perPiece) + ' / ' + escapeHtml(t('egg_per_piece')) + '</small></div>' +
        '</div>';
    }).join('');
  }

  function renderPricesDate() {
    var el = document.getElementById('pricesDate');
    if (!el || !state.data) return;
    el.textContent = state.lang === 'en'
      ? '📅 Prices for ' + state.data.date
      : '📅 ' + (state.data.dateBn || state.data.date) + '-এর বাজারদর';
    var fresh = document.getElementById('freshness');
    if (fresh) {
      var todayDhaka = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
      var label = state.data.date === todayDhaka ? t('fresh_today') : t('fresh_latest');
      var upd = '';
      if (state.data.updatedAt) {
        var d = new Date(state.data.updatedAt);
        if (!isNaN(d)) upd = ' • ' + t('fresh_updated') + ' ' + d.toLocaleString(state.lang === 'en' ? 'en-GB' : 'bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
      }
      fresh.textContent = label + upd;
    }
    var nd = document.getElementById('noticeDate');
    if (nd) nd.textContent = state.lang === 'en' ? ('List date: ' + state.data.date) : ('তালিকার তারিখ: ' + (state.data.dateBn || state.data.date));
    var note = document.getElementById('pricesNote');
    if (note) {
      note.textContent = state.lang === 'en'
        ? 'Official daily market prices (retail & wholesale). Local shop prices may vary slightly.'
        : (state.data.note || '');
    }
  }

  // ---- Sparkline & trend chart SVGs ----
  function getSeries(key, mode) {
    var out = [];
    state.history.forEach(function (snap) {
      var entry = snap[mode] && snap[mode][key];
      if (entry) out.push({ date: snap.date, min: entry.min, max: entry.max, avg: entry.avg });
    });
    return out;
  }

  function buildSparklineSvg(series) {
    if (!series || series.length < 2) return '';
    var vals = series.map(function (p) { return p.avg; });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    var span = hi - lo || 1;
    var w = 74, h = 24, pad = 2;
    var coords = vals.map(function (v, idx) {
      var x = (idx / (vals.length - 1)) * (w - pad * 2) + pad;
      var y = h - pad - ((v - lo) / span) * (h - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var delta = vals[vals.length - 1] - vals[0];
    var stroke = delta > 0.01 ? 'var(--price-up)' : delta < -0.01 ? 'var(--price-down)' : 'var(--muted)';
    var last = coords.split(' ').pop().split(',');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<polyline fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="' + coords + '" />' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.6" fill="' + stroke + '" />' +
      '</svg>';
  }

  function buildDetailChartHtml(key, mode) {
    if (!state.historyLoaded) {
      return '<div class="prices-status" style="padding:10px">' + escapeHtml(t('history_loading')) + '</div>';
    }
    var series = getSeries(key, mode);
    if (series.length < 2) {
      return '<div class="prices-status" style="padding:10px">' + escapeHtml(t('history_none')) + '</div>';
    }
    var vals = series.map(function (p) { return p.avg; });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    var span = hi - lo || 1;
    var w = 520, h = 110, padX = 12, padY = 14;
    var pts = series.map(function (p, i) {
      var x = padX + (i / (series.length - 1)) * (w - padX * 2);
      var y = h - padY - ((p.avg - lo) / span) * (h - padY * 2);
      return { x: x, y: y, p: p };
    });
    var line = pts.map(function (pt) { return pt.x.toFixed(1) + ',' + pt.y.toFixed(1); }).join(' ');
    var area = padX + ',' + (h - padY) + ' ' + line + ' ' + (w - padX) + ',' + (h - padY);
    var delta = vals[vals.length - 1] - vals[0];
    var stroke = delta > 0.01 ? 'var(--price-up)' : delta < -0.01 ? 'var(--price-down)' : 'var(--brand)';
    var dots = pts.map(function (pt) {
      return '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.4" fill="' + stroke + '">' +
        '<title>' + escapeHtml(fmtShortDate(pt.p.date) + ': ' + fmtPriceRange(pt.p.min, pt.p.max)) + '</title></circle>';
    }).join('');
    var pct = vals[0] ? ((delta / vals[0]) * 100) : 0;
    var pctLabel = (pct > 0 ? '+' : '') + fmtNum(pct.toFixed(1)) + '%';

    return '<div class="trend-chart-box">' +
      '<div class="trend-chart-head">' +
        '<span>' + escapeHtml(t('history_label')) + ' (' + fmtNum(series.length) + 'd)</span>' +
        '<span style="color:' + stroke + '">' + pctLabel + '</span>' +
      '</div>' +
      '<svg class="trend-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + escapeHtml(t('history_label')) + '">' +
        '<polygon points="' + area + '" fill="' + stroke + '" fill-opacity="0.12" />' +
        '<polyline fill="none" stroke="' + stroke + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + line + '" />' +
        dots +
      '</svg>' +
      '<div class="trend-dates">' +
        '<span>' + escapeHtml(fmtShortDate(series[0].date)) + '</span>' +
        '<span>' + escapeHtml(t('history_low')) + ': ৳ ' + fmtNum(lo) + ' • ' + escapeHtml(t('history_high')) + ': ৳ ' + fmtNum(hi) + '</span>' +
        '<span>' + escapeHtml(fmtShortDate(series[series.length - 1].date)) + '</span>' +
      '</div>' +
      '</div>';
  }

  // ---- Main render ----
  function chgBadge(c) {
    if (c > 0) return '<span class="chg up">' + escapeHtml(t('chg_up')) + ' ' + fmtNum(Math.abs(c)) + '%</span>';
    if (c < 0) return '<span class="chg down">' + escapeHtml(t('chg_down')) + ' ' + fmtNum(Math.abs(c)) + '%</span>';
    return '<span class="chg flat">' + escapeHtml(t('chg_flat')) + '</span>';
  }

  function renderSummary(items) {
    var strip = document.getElementById('summaryStrip');
    if (!strip) return;
    var up = 0, down = 0, flat = 0;
    items.forEach(function (it) {
      var c = it.change || 0;
      if (c > 0) up++;
      else if (c < 0) down++;
      else flat++;
    });
    strip.hidden = false;
    strip.innerHTML =
      '<span class="sum-pill">' + escapeHtml(t('sum_total')) + ': ' + fmtNum(items.length) + '</span>' +
      '<span class="sum-pill up">▲ ' + escapeHtml(t('sum_up')) + ': ' + fmtNum(up) + '</span>' +
      '<span class="sum-pill down">▼ ' + escapeHtml(t('sum_down')) + ': ' + fmtNum(down) + '</span>' +
      '<span class="sum-pill">— ' + escapeHtml(t('sum_flat')) + ': ' + fmtNum(flat) + '</span>';
  }

  function matchesSearch(it, q) {
    if (!q) return true;
    var nq = normBn(q);
    var nameNorm = normBn(it.name);
    var catNorm = normBn(it.category);
    var enName = (ITEM_EN[itemKey(it.name)] || '').toLowerCase();
    if (nameNorm.indexOf(nq) !== -1 || catNorm.indexOf(nq) !== -1 || enName.indexOf(nq) !== -1) return true;
    var words = nq.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      var alias = SEARCH_ALIASES[words[i]];
      if (alias && nameNorm.indexOf(normBn(alias)) !== -1) return true;
    }
    return false;
  }

  function buildOppositeMap() {
    var otherMode = state.mode === 'retail' ? 'wholesale' : 'retail';
    var map = {};
    ((state.data && state.data[otherMode]) || []).forEach(function (it) {
      map[itemKey(it.name)] = it;
    });
    return map;
  }

  function isPinned(key) {
    return state.pins.indexOf(key) !== -1;
  }

  function isInList(key) {
    return state.list.some(function (x) { return x.key === key; });
  }

  function render() {
    var listEl = document.getElementById('priceList');
    var catRow = document.getElementById('catRow');
    if (!state.data || !listEl || !catRow) return;

    var items = state.data[state.mode] || [];
    renderSummary(items);

    var cats = ['সব'];
    items.forEach(function (it) { if (cats.indexOf(it.category) === -1) cats.push(it.category); });
    if (cats.indexOf(state.cat) === -1) state.cat = 'সব';

    catRow.innerHTML = cats.map(function (c) {
      var active = c === state.cat;
      return '<button type="button" class="cat-chip' + (active ? ' active' : '') +
        '" aria-pressed="' + (active ? 'true' : 'false') +
        '" data-cat="' + escapeHtml(c) + '">' + escapeHtml(catLabel(c)) + '</button>';
    }).join('');

    var q = state.query.trim();
    var filtered = items.filter(function (it) {
      var key = itemKey(it.name);
      var ch = it.change || 0;
      if (state.cat !== 'সব' && it.category !== state.cat) return false;
      if (state.chgFilter === 'up' && ch <= 0) return false;
      if (state.chgFilter === 'down' && ch >= 0) return false;
      if (state.chgFilter === 'flat' && ch !== 0) return false;
      if (state.chgFilter === 'pinned' && !isPinned(key)) return false;
      return matchesSearch(it, q);
    });

    var rc = document.getElementById('resultCount');
    if (rc) rc.textContent = (state.lang === 'en' ? t(state.mode === 'retail' ? 'other_retail' : 'other_wholesale') + ': ' : t(state.mode === 'retail' ? 'other_retail' : 'other_wholesale') + ' দরে ') + fmtNum(filtered.length) + t('result_count');

    if (state.sort === 'price_asc') {
      filtered.sort(function (a, b) { return ((a.min + a.max) / 2) - ((b.min + b.max) / 2); });
    } else if (state.sort === 'price_desc') {
      filtered.sort(function (a, b) { return ((b.min + b.max) / 2) - ((a.min + a.max) / 2); });
    } else if (state.sort === 'chg_desc') {
      filtered.sort(function (a, b) { return (b.change || 0) - (a.change || 0); });
    } else if (state.sort === 'chg_asc') {
      filtered.sort(function (a, b) { return (a.change || 0) - (b.change || 0); });
    } else if (state.chgFilter !== 'pinned') {
      // Float pinned items to top inside default category view only when user has pins? Keep natural order unless pinned filter.
    }

    if (!filtered.length) {
      var emptyMsg = state.chgFilter === 'pinned' ? t('empty_pinned') : t('empty_items');
      listEl.innerHTML = '<div class="prices-status">' + escapeHtml(emptyMsg) + '</div>';
      return;
    }

    var oppMap = buildOppositeMap();
    var otherLabel = state.mode === 'retail' ? t('other_wholesale') : t('other_retail');
    var groupByCat = state.cat === 'সব' && state.sort === 'default';
    var html = '';
    var lastCat = null;

    filtered.forEach(function (it) {
      if (groupByCat && it.category !== lastCat) {
        lastCat = it.category;
        html += '<div class="cat-title">🧺 ' + escapeHtml(catLabel(it.category)) + '</div>';
      }
      var key = itemKey(it.name);
      var pinned = isPinned(key);
      var inList = isInList(key);
      var expanded = state.expandedKey === key;
      var opp = oppMap[key];
      // খুচরা/পাইকারি সম্পূর্ণ আলাদা তালিকা: কার্ডে শুধু নির্বাচিত মোডের দরই দেখানো হয়।
      // অন্য মোডের দর শুধু পণ্যে ক্লিক করলে বিস্তারিত তুলনায় আসে।
      var spreadTag = '';
      var spark = buildSparklineSvg(getSeries(key, state.mode));

      html += '<div class="item-card' + (expanded ? ' expanded' : '') + '" data-key="' + escapeHtml(key) + '">';
      html += '<div class="item-row" role="button" tabindex="0" aria-expanded="' + (expanded ? 'true' : 'false') + '" data-toggle-detail="' + escapeHtml(key) + '">';
      html += '<div class="item-actions">';
      html += '<button type="button" class="mini-btn' + (pinned ? ' pinned' : '') + '" data-pin="' + escapeHtml(key) + '" aria-label="' + escapeHtml(t('pin_aria')) + '" aria-pressed="' + (pinned ? 'true' : 'false') + '">' + (pinned ? '★' : '☆') + '</button>';
      html += '<button type="button" class="mini-btn' + (inList ? ' in-list' : '') + '" data-add="' + escapeHtml(key) + '" aria-label="' + escapeHtml(t('add_aria')) + '">' + (inList ? '✓' : '+') + '</button>';
      html += '</div>';
      html += '<div class="item-info"><div class="item-name">' + escapeHtml(itemLabel(it)) + '</div>' +
        '<div class="item-sub"><span>' + escapeHtml(unitLabel(it.unit)) + '</span>' + spreadTag + '</div></div>';
      html += '<div class="spark-wrap">' + spark + '</div>';
      html += '<div class="item-right"><div class="item-price">' + fmtPriceRange(it.min, it.max) + '</div>' + chgBadge(it.change || 0) + '</div>';
      html += '</div>';

      if (expanded) {
        var curAvg2 = (it.min + it.max) / 2;
        var oppText = opp ? fmtPriceRange(opp.min, opp.max) : '—';
        var diffText = '—';
        if (opp) {
          var oAvg2 = (opp.min + opp.max) / 2;
          var pctSpread = oAvg2 ? (((curAvg2 - oAvg2) / oAvg2) * 100) : 0;
          diffText = '৳ ' + fmtNum(Math.abs(curAvg2 - oAvg2).toFixed(1)) + ' (' + (pctSpread > 0 ? '+' : '') + fmtNum(pctSpread.toFixed(1)) + '%)';
        }
        html += '<div class="item-detail">';
        html += '<div class="detail-compare">';
        html += '<div class="detail-stat"><small>' + escapeHtml(state.mode === 'retail' ? t('other_retail') : t('other_wholesale')) + '</small><strong>' + fmtPriceRange(it.min, it.max) + '</strong></div>';
        html += '<div class="detail-stat"><small>' + escapeHtml(otherLabel) + '</small><strong>' + oppText + '</strong></div>';
        html += '<div class="detail-stat"><small>' + escapeHtml(t('spread_label')) + '</small><strong>' + diffText + '</strong></div>';
        html += '</div>';
        html += buildDetailChartHtml(key, state.mode);
        html += '</div>';
      }
      html += '</div>';
    });

    listEl.innerHTML = html;
  }

  // ---- Shopping List Drawer ----
  function findRetailItem(key) {
    // ফর্দের হিসাব নির্বাচিত মোডের (খুচরা/পাইকারি) দরেই হয়; ওই মোডে দর না থাকলে তথ্য নেই।
    var src = (state.data && state.data[state.mode]) || [];
    for (var i = 0; i < src.length; i++) {
      if (itemKey(src[i].name) === key) return src[i];
    }
    return null;
  }

  function renderDrawer() {
    var body = document.getElementById('listDrawerBody');
    var totalEl = document.getElementById('drawerTotalVal');
    var badge = document.getElementById('listCountBadge');
    var fab = document.getElementById('fabListBtn');
    var fabText = document.getElementById('fabListText');
    if (!body || !totalEl) return;

    var count = state.list.length;
    if (badge) {
      badge.hidden = count === 0;
      badge.textContent = fmtNum(count);
    }

    var minSum = 0, maxSum = 0;
    if (!count) {
      body.innerHTML = '<div class="drawer-empty">' + escapeHtml(t('drawer_empty')) + '</div>';
      totalEl.textContent = '৳ ' + fmtNum(0);
      if (fab) fab.hidden = true;
      return;
    }

    body.innerHTML = state.list.map(function (entry) {
      var it = findRetailItem(entry.key);
      var name = it ? itemLabel(it) : entry.key;
      var unit = it ? unitLabel(it.unit) : '';
      var mn = it ? it.min * entry.qty : 0;
      var mx = it ? it.max * entry.qty : 0;
      if (!entry.done) {
        minSum += mn;
        maxSum += mx;
      }
      return '<div class="list-entry' + (entry.done ? ' done' : '') + '">' +
        '<input type="checkbox" data-check="' + escapeHtml(entry.key) + '"' + (entry.done ? ' checked' : '') + ' aria-label="' + escapeHtml(name) + '" />' +
        '<div class="list-entry-info">' +
          '<div class="list-entry-name">' + escapeHtml(name) + '</div>' +
          '<div class="list-entry-meta">' + escapeHtml(unit) + (it ? ' • ' + fmtPriceRange(mn, mx) : ' • — ' + escapeHtml(t('no_data'))) + '</div>' +
        '</div>' +
        '<div class="qty-ctrl">' +
          '<button type="button" class="qty-btn" data-qty="-1" data-item="' + escapeHtml(entry.key) + '" aria-label="কমান">−</button>' +
          '<span class="qty-val">' + fmtNum(entry.qty) + '</span>' +
          '<button type="button" class="qty-btn" data-qty="1" data-item="' + escapeHtml(entry.key) + '" aria-label="বাড়ান">+</button>' +
        '</div>' +
        '</div>';
    }).join('');

    var totalStr = fmtPriceRange(Math.round(minSum), Math.round(maxSum));
    totalEl.textContent = totalStr;
    if (fab && fabText) {
      fab.hidden = false;
      fabText.textContent = fmtNum(count) + ' • ' + totalStr;
    }
  }

  function setDrawerOpen(open) {
    var drawer = document.getElementById('listDrawer');
    var backdrop = document.getElementById('listBackdrop');
    var btn = document.getElementById('listOpenBtn');
    if (!drawer || !backdrop) return;
    drawer.hidden = !open;
    backdrop.hidden = !open;
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) renderDrawer();
  }

  function togglePin(key) {
    var idx = state.pins.indexOf(key);
    if (idx === -1) {
      state.pins.push(key);
      showToast('★ ' + t('toast_pinned'));
    } else {
      state.pins.splice(idx, 1);
      showToast(t('toast_unpinned'));
    }
    writeJson(STORAGE.pins, state.pins);
    render();
  }

  function toggleListItem(key) {
    var idx = state.list.findIndex(function (x) { return x.key === key; });
    if (idx === -1) {
      state.list.push({ key: key, qty: 1, done: false });
      showToast('✓ ' + t('toast_added'));
    } else {
      state.list.splice(idx, 1);
      showToast(t('toast_removed'));
    }
    writeJson(STORAGE.list, state.list);
    render();
    renderDrawer();
  }

  // ---- Mode switching & event delegation ----
  function setMode(m) {
    if (m !== 'retail' && m !== 'wholesale') return;
    state.mode = m;
    state.cat = 'সব';
    state.expandedKey = null;
    try {
      localStorage.setItem(STORAGE.mode, m);
      var url = new URL(window.location.href);
      url.searchParams.set('mode', m);
      window.history.replaceState(null, '', url);
    } catch {}
    updateModeUI();
    render();
    renderDrawer();
  }

  function bindEvents() {
    document.getElementById('tabRetail').addEventListener('click', function () { setMode('retail'); });
    document.getElementById('tabWholesale').addEventListener('click', function () { setMode('wholesale'); });
    var searchInput = document.getElementById('priceSearch');
    var searchClear = document.getElementById('searchClearBtn');
    searchInput.addEventListener('input', function (e) {
      state.query = e.target.value;
      if (searchClear) searchClear.hidden = !e.target.value;
      render();
    });
    if (searchClear) searchClear.addEventListener('click', function () {
      searchInput.value = '';
      state.query = '';
      searchClear.hidden = true;
      searchInput.focus();
      render();
    });

    var shareBtn = document.getElementById('shareBtn');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      var url = 'https://anowaranas.is-a.dev/bazardor/?mode=' + state.mode;
      var payload = { title: t('share_title'), text: t('share_title'), url: url };
      if (navigator.share) {
        navigator.share(payload).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url)
          .then(function () { showToast(t('share_copied')); })
          .catch(function () { showToast(t('toast_copy_fail')); });
      }
    });

    var toTop = document.getElementById('toTopBtn');
    if (toTop) {
      window.addEventListener('scroll', function () {
        toTop.hidden = window.scrollY < 700;
      }, { passive: true });
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    document.getElementById('sortSelect').addEventListener('change', function (e) {
      state.sort = e.target.value;
      render();
    });

    // Event delegation on filter pills
    document.getElementById('chgFilterRow').addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-pill');
      if (!btn) return;
      state.chgFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('.filter-pill').forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      render();
    });

    // Event delegation on category chips
    document.getElementById('catRow').addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-chip');
      if (!btn) return;
      state.cat = btn.getAttribute('data-cat');
      render();
    });

    // Event delegation on price list cards
    var listEl = document.getElementById('priceList');
    listEl.addEventListener('click', function (e) {
      var pinBtn = e.target.closest('[data-pin]');
      if (pinBtn) {
        e.stopPropagation();
        togglePin(pinBtn.getAttribute('data-pin'));
        return;
      }
      var addBtn = e.target.closest('[data-add]');
      if (addBtn) {
        e.stopPropagation();
        toggleListItem(addBtn.getAttribute('data-add'));
        return;
      }
      var row = e.target.closest('[data-toggle-detail]');
      if (row) {
        var k = row.getAttribute('data-toggle-detail');
        state.expandedKey = state.expandedKey === k ? null : k;
        render();
      }
    });
    listEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var row = e.target.closest('[data-toggle-detail]');
      if (!row || e.target.closest('button')) return;
      e.preventDefault();
      var k = row.getAttribute('data-toggle-detail');
      state.expandedKey = state.expandedKey === k ? null : k;
      render();
    });

    // Drawer controls
    document.getElementById('listOpenBtn').addEventListener('click', function () { setDrawerOpen(true); });
    document.getElementById('fabListBtn').addEventListener('click', function () { setDrawerOpen(true); });
    document.getElementById('listCloseBtn').addEventListener('click', function () { setDrawerOpen(false); });
    document.getElementById('listBackdrop').addEventListener('click', function () { setDrawerOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setDrawerOpen(false);
    });

    document.getElementById('listDrawerBody').addEventListener('click', function (e) {
      var qBtn = e.target.closest('[data-qty]');
      if (qBtn) {
        var key = qBtn.getAttribute('data-item');
        var delta = parseInt(qBtn.getAttribute('data-qty'), 10);
        var idx = state.list.findIndex(function (x) { return x.key === key; });
        if (idx !== -1) {
          state.list[idx].qty += delta;
          if (state.list[idx].qty <= 0) state.list.splice(idx, 1);
          writeJson(STORAGE.list, state.list);
          renderDrawer();
          render();
        }
      }
    });
    document.getElementById('listDrawerBody').addEventListener('change', function (e) {
      var cb = e.target.closest('[data-check]');
      if (!cb) return;
      var key = cb.getAttribute('data-check');
      var found = state.list.find(function (x) { return x.key === key; });
      if (found) {
        found.done = cb.checked;
        writeJson(STORAGE.list, state.list);
        renderDrawer();
      }
    });

    document.getElementById('copyListBtn').addEventListener('click', function () {
      if (!state.list.length) return;
      var lines = [t('drawer_title') + ' — ' + modeShort() + ' (' + (state.data ? state.data.date : '') + ')'];
      var minS = 0, maxS = 0;
      state.list.forEach(function (entry) {
        var it = findRetailItem(entry.key);
        var nm = it ? itemLabel(it) : entry.key;
        var mn = it ? it.min * entry.qty : 0;
        var mx = it ? it.max * entry.qty : 0;
        if (!entry.done) { minS += mn; maxS += mx; }
        lines.push((entry.done ? '✓ ' : '• ') + nm + ' × ' + entry.qty + (it ? ' — ' + fmtPriceRange(mn, mx) : ''));
      });
      lines.push(t('drawer_est') + ' (' + modeShort() + '): ' + fmtPriceRange(Math.round(minS), Math.round(maxS)));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines.join('\n'))
          .then(function () { showToast(t('toast_copied')); })
          .catch(function () { showToast(t('toast_copy_fail')); });
      } else {
        showToast(t('toast_copy_fail'));
      }
    });

    document.getElementById('clearListBtn').addEventListener('click', function () {
      state.list = [];
      writeJson(STORAGE.list, state.list);
      renderDrawer();
      render();
      showToast(t('toast_cleared'));
    });

    // Scroll reveal + active nav pill
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var revObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      revealEls.forEach(function (el) { revObs.observe(el); });

      var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-pill[href^="#"]'));
      var secObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = '#' + entry.target.id;
            navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === id); });
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      navLinks.forEach(function (a) {
        var sec = document.querySelector(a.getAttribute('href'));
        if (sec) secObs.observe(sec);
      });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  // ---- Data loading ----
  function loadHistory() {
    fetchJsonWithFallback('./history/index.json')
      .then(function (idx) {
        var dates = (idx && idx.dates ? idx.dates : []).slice(-30);
        return Promise.all(dates.map(function (d) {
          return fetchJsonWithFallback('./history/' + d + '.json').catch(function () { return null; });
        }));
      })
      .then(function (snaps) {
        state.history = snaps.filter(Boolean).map(function (s) {
          var rec = { date: s.date, retail: {}, wholesale: {} };
          ['retail', 'wholesale'].forEach(function (m) {
            (s[m] || []).forEach(function (it) {
              var k = itemKey(it.name);
              rec[m][k] = { min: it.min, max: it.max, avg: (it.min + it.max) / 2 };
            });
          });
          return rec;
        });
        state.historyLoaded = true;
        render();
      })
      .catch(function () {
        state.historyLoaded = true;
      });
  }

  function initData() {
    fetchJsonWithFallback('./egg-rates.json')
      .then(function (e) { state.eggData = e; renderEggRates(); })
      .catch(function () {});

    fetchJsonWithFallback('./prices.json')
      .then(function (d) {
        state.data = d;
        renderPreview();
        renderPricesDate();
        render();
        renderDrawer();
        loadHistory();
      })
      .catch(function () {
        document.getElementById('pricesDate').textContent = t('brand_title');
        document.getElementById('priceList').innerHTML =
          '<div class="prices-status">' + escapeHtml(t('prices_error')) + '</div>';
      });
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  initTheme();
  bindEvents();
  initLang();
  initData();
})();
