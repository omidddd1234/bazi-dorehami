import React, { useState } from 'react';
import { assetUrl } from '../utils/assetPath';
import {
  Flag,
  Users,
  UserCheck,
  MessageSquare,
  Lightbulb,
  ShieldAlert,
  Timer,
  Edit3,
  ChevronDown,
  ChevronUp,
  Info,
  X,
  ArrowRight,
  Theater,
  Flame,
  Trophy,
  Zap,
  Volume2,
  Swords,
  AlertOctagon,
  CheckCircle2,
  EyeOff,
  BookOpen,
  KeyRound,
} from 'lucide-react';
import {
  SPY_FAQS,
  SPY_INTRO_BOOK,
  SPY_ROLES,
  SPY_SCENARIOS,
  SPY_TUTORIAL_STEPS,
} from '../data/spyRolesData';
import { SpyRole, SpyScenario } from '../types';
import {
  CodenamesCrestSVG,
  DowrBombSVG,
  PantomimeCrestSVG,
  RolePortraitSVG,
  SpyPartyCrestSVG,
} from './SvgArtworks';
import { SoundEngine } from '../utils/soundEngine';

export type TutorialGameId = 'spy' | 'pantomime' | 'dowr' | 'codenames';

interface TutorialsHubProps {
  onBack?: () => void;
  initialGameTab?: TutorialGameId;
}

interface GameModeCardDetail {
  id: string;
  name: string;
  gameTitle: string;
  badge: string;
  summary: string;
  howToPlay: string[];
  scoringAndTime: string[];
  exceptionsAndFouls: string[];
  proTips: string[];
}

const PANTOMIME_MODE_CARDS: GameModeCardDetail[] = [
  {
    id: 'panto_classic',
    name: 'مسابقه عادی (کلاسیک)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: 'ضرب‌المثل ۳/۵/۷ امتیازی · سایر موضوعات ۲/۴/۶ امتیازی · کلمه طلایی ۳۰ امتیازی',
    summary:
      'تیم‌ها در چند دور مختلف (۳ تا ۳۰ دور) با هم رقابت می‌کنند که در هر دور تنها یک کلمه یا ضرب‌المثل به عنوان سوال مطرح خواهد شد که اجراکننده باید بدون حرف زدن و بدون اشاره به اشیای اطراف به آن اشاره کند.',
    howToPlay: [
      '۱. در صفحه «تعریف مسابقه جدید» نوع مسابقه را روی «عادی» قرار دهید، تعداد تیم‌ها (۲ تا ۶ تیم)، نام تیم‌ها، تعداد دورها (۳ تا ۳۰ دور) و زمان مسابقه (خودکار یا دستی ۴۵ ثانیه تا ۵ دقیقه) را مشخص کنید.',
      '۲. در جدول امتیازات دور، نوبت تیم فعال با رنگ آبی و آیکون پخش مشخص شده است؛ دکمه پخش را بزنید تا وارد صفحه «انتخاب موضوع» شوید.',
      '۳. یکی از ۱۲ موضوع را انتخاب کنید: «ضرب المثل» دارای امتیازهای ۳، ۵ و ۷ است و سایر موضوعات (اشیاء، عمومی، فیلم و سریال، مشاهیر، اماکن و گردشگری، ورزشی، تکنولوژی و علمی، خوراکی، جانوران، شغل و موقعیت‌های طنز) دارای امتیازهای ۲، ۴ و ۶ هستند.',
      '۴. همچنین در پایین صفحه انتخاب موضوع، دکمه طلایی «۳۰» (کلمه طلایی) قرار دارد که در صورت پاسخ درست ۳۰ امتیاز می‌دهد اما در صورت پاسخ غلط، تیم از بازی حذف خواهد شد!',
    ],
    scoringAndTime: [
      'امتیاز موضوعات عادی: آسان ۲ امتیاز | متوسط ۴ امتیاز | سخت ۶ امتیاز.',
      'امتیاز موضوع ضرب‌المثل: آسان ۳ امتیاز | متوسط ۵ امتیاز | سخت ۷ امتیاز.',
      'کلمه طلایی: ۳۰ امتیاز (با ریسک حذف شدن تیم از کل مسابقه در صورت پاسخ غلط!).',
      'زمان خودکار (نسبت به سختی کلمه) یا زمان دستی (۴۵ ثانیه تا ۵ دقیقه).',
    ],
    exceptionsAndFouls: [
      'لب زدن، گفتن حروف، تولید هرگونه صدا یا نوشتن حروف در هوا خطاست.',
      'اشاره مستقیم به اشیای داخل اتاق که نامشان در کلمه وجود دارد خطاست.',
      'در صفحه آبی‌رنگ اجرا، سه دکمه «درست» (سبز)، «خطا» (نارنجی) و «غلط» (قرمز) در پایین صفحه قرار دارند.',
    ],
    proTips: [
      'اگر از هم‌تیمی‌های خود مطمئن هستید و عقب افتاده‌اید، کلمه طلایی ۳۰ امتیازی می‌تواند یک‌شبه شما را صدرنشین کند؛ اما مراقب حذف شدن باشید!',
    ],
  },
  {
    id: 'panto_speed',
    name: 'مسابقه سرعتی (۸ سوال در هر دور)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: '۸ سوال پشت سر هم در یک نوبت · نمایش شمارنده ۱ از ۸',
    summary:
      'مشابه مسابقه عادی است، با این تفاوت که در هر دور ۸ سوال مطرح می‌شود که اجراکننده باید در مدت زمانی مشخص و در همان دور، به همه‌ی آن‌ها اشاره کند.',
    howToPlay: [
      '۱. تایمر نوبت تیم شروع به کار می‌کند و سوال اول همراه با نشانگر «۱ از ۸» در مرکز صفحه آبی ظاهر می‌شود.',
      '۲. با هر حدس درست، دکمه سبز «درست» را بزنید تا امتیاز ثبت شود و بلافاصله کلمه بعدی (۲ از ۸ الی ۸ از ۸) نمایش داده شود.',
      '۳. اگر روی کلمه‌ای گیر کردید، با زدن دکمه قرمز «غلط» می‌توانید به سراغ سوال بعدی از ۸ سوال بروید.',
    ],
    scoringAndTime: [
      '۸ سوال پیاپی در هر نوبت.',
      'هر پاسخ صحیح = ۱ امتیاز فوری.',
    ],
    exceptionsAndFouls: [
      'در حالت سرعتی نیز تمام قوانین ممنوعیت حرف زدن و اشاره به اشیای اتاق برقرار است.',
      'زدن دکمه «خطا» ۱ امتیاز از تیم کسر می‌کند.',
    ],
    proTips: [
      'روی هیچ کلمه‌ای بیش از ۱۵ ثانیه توقف نکنید تا بتوانید هر ۸ کلمه دور خود را ببینید و بیشترین امتیاز را جمع کنید.',
    ],
  },
  {
    id: 'panto_sound',
    name: 'مسابقه صدابازی (۵ کلمه در ۱ دقیقه)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: '۱ دقیقه زمان · ۵ کلمه در هر دور · فقط با درآوردن صدا!',
    summary:
      'یک نوع مسابقه سرعتی است که در آن شما ۱ دقیقه زمان دارید تا با درآوردن صدای ۵ کلمه نمایش داده شده در هر دور (بدون حرکت دست و بدون گفتن کلمه)، امتیاز آن دور را از آن خود کنید.',
    howToPlay: [
      '۱. اجراکننده دست‌هایش را پشت کمر قفل می‌کند و تایمر ۱ دقیقه‌ای (۰۱:۰۰) شروع می‌شود.',
      '۲. ۵ کلمه صوتی (با نشانگر «۱ از ۵» تا «۵ از ۵») یکی پس از دیگری نمایش داده می‌شوند.',
      '۳. هم‌تیمی‌ها با شنیدن افکت صوتی کلمات را حدس می‌زنند.',
    ],
    scoringAndTime: [
      'زمان استاندارد: ۱ دقیقه برای ۵ کلمه در هر دور.',
      'هر کلمه که با افکت صوتی درست حدس زده شود امتیاز آن را ثبت می‌کند.',
    ],
    exceptionsAndFouls: [
      'هرگونه حرکت دادن دست، سر یا بدن برای ادا درآوردن خطاست!',
      'گفتن کلمات یا حروف الفبا در لابه‌لای صداها خطاست.',
    ],
    proTips: [
      'برای کلماتی مثل «موتورسیکلت»، «جاروبرقی» یا «عطسه»، ریتم و زیر و بمی صدا کلید اصلی رساندن مفهوم است.',
    ],
  },
  {
    id: 'panto_battle',
    name: 'مسابقه جنگی (جدید - حذفی همزمان)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: 'رقابت همزمان · حذف تیمی که تایمر در نوبتش تمام شود!',
    summary:
      'چند تیم به صورت همزمان برای مسابقه حاضر می‌شوند. تیمی که در پایان زمان مقرر مسابقه نوبتش باشد و به سوال پاسخ نداده باشد، بازنده و حذف خواهد شد. این روال تا حذف همه تیم‌ها و باقی ماندن یک تیم به عنوان برنده ادامه خواهد داشت.',
    howToPlay: [
      '۱. زمان مسابقه (خودکار یا دستی بین ۴۵ ثانیه تا ۵ دقیقه) شروع می‌شود و تیم اول کلمه را اجرا می‌کند.',
      '۲. به محض اینکه تیم اول درست پاسخ داد و دکمه «درست» زده شد، نوبت فوراً در همان تایمر در حال حرکت به تیم بعدی منتقل می‌شود!',
      '۳. هر تیمی که تایمر در نوبت او به صفر برسد (یا پاسخ غلط بدهد)، علامت «حذف شده» (ضربدر قرمز) می‌گیرد و از دور رقابت خارج می‌شود تا در نهایت یک تیم برنده باقی بماند.',
    ],
    scoringAndTime: [
      'قابل تنظیم به صورت خودکار یا دستی (۴۵ ثانیه تا ۵ دقیقه).',
      'بقای آخرین تیم = قهرمانی در مسابقه جنگی!',
    ],
    exceptionsAndFouls: [
      'تعلل یا وقت‌کشی عمدی به ضرر خود تیم است چون تایمر در نوبت خودشان رو به اتمام است!',
    ],
    proTips: [
      'در ثانیه‌های پایانی، سرعت عمل در زدن دکمه «درست» و تحویل نوبت به تیم بعدی مرگ و زندگی است!',
    ],
  },
  {
    id: 'panto_boom5',
    name: 'مسابقه ۵ ثانیه‌ای (جدید)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: '۲ تا ۶ بازیکن انفرادی · سوال ۳ بخشی در ۵ ثانیه',
    summary:
      'از هر شخص حاضر در مسابقه، سوالی ۳ بخشی پرسیده خواهد شد که باید در ۵ ثانیه به آن‌ها پاسخ دهد تا امتیاز دریافت کند. در این حالت شما حداقل به ۲ نفر و حداکثر به ۶ نفر بازیکن احتیاج خواهید داشت و دیگر خبری از گروه‌بندی نیست.',
    howToPlay: [
      '۱. سوال ۳ بخشی (مثلاً «۳ تا غذای نونی که توش گوشت نداره نام ببر!») روی صفحه آبی ظاهر می‌شود.',
      '۲. تایمر ۵ ثانیه‌ای (۰۰:۰۵) بلافاصله شروع به شمارش معکوس می‌کند.',
      '۳. اگر بازیکن هر ۳ مورد را در ۵ ثانیه نام ببرد دکمه سبز «درست» و در غیر این صورت دکمه قرمز «غلط» زده می‌شود.',
    ],
    scoringAndTime: [
      'زمان ثابت ۵ ثانیه برای هر سوال ۳ بخشی.',
      'رقابت انفرادی بین ۲ تا ۶ بازیکن.',
    ],
    exceptionsAndFouls: [
      'گفتن موارد تکراری یا نامرتبط قبول نیست.',
    ],
    proTips: [
      'فکر نکنید؛ اولین گزینه‌هایی که به ذهنتان می‌رسد را بلافاصله با صدای بلند بگویید!',
    ],
  },
  {
    id: 'panto_free',
    name: 'حالت بدون زمان (دوستانه)',
    gameTitle: 'پانتومیم (ادابازی)',
    badge: 'تایمر خاموش · مخصوص دورهمی خانوادگی',
    summary:
      'حالت آرام و بدون استرس ثانیه‌شمار! مناسب برای دورهمی‌های خانوادگی یا زمانی که می‌خواهید روی اجرای تئاتری و خنده‌دار ضرب‌المثل‌ها تمرکز کنید.',
    howToPlay: [
      '۱. تیم موضوع و امتیاز (۲/۴/۶ یا ۳/۵/۷ برای ضرب‌المثل) را انتخاب می‌کند.',
      '۲. هیچ تایمری شمارش معکوس نمی‌کند و اجراکننده با خیال راحت صحنه را اجرا می‌کند.',
      '۳. پس از رسیدن به جواب، دکمه سبز «درست» زده شده و امتیاز کامل ثبت می‌شود.',
    ],
    scoringAndTime: [
      'بدون محدودیت زمانی.',
      'امتیاز کامل موضوعات محاسبه می‌شود.',
    ],
    exceptionsAndFouls: [
      'قوانین عدم صحبت کردن و عدم اشاره به اشیای محیط همچنان برقرار است.',
    ],
    proTips: [
      'بهترین حالت برای اجرای دسته‌بندی «موقعیت‌های طنز» و «ضرب المثل» در جمع‌های خانوادگی همین حالت است.',
    ],
  },
];

const DOWR_MODE_CARDS: GameModeCardDetail[] = [
  {
    id: 'dowr_classic_bomb',
    name: '۱. دُور کلاسیک (بمب زمان‌دار چرخشی)',
    gameTitle: 'بازی دُور',
    badge: 'چرخش ساعتگرد گوشی · انفجار در دست تیم بازنده',
    summary:
      'رقابت کلامی نفس‌گیر دور میز دایره‌ای! بازیکنان به تیم‌های ۲ نفره تقسیم می‌شوند و یکی‌درمیان دور دایره می‌نشینند (هم‌تیمی‌ها روبه‌روی هم). گوشی مثل یک بمب روشن دست‌به‌دست می‌شود و هر تیم باید سریع کلمه را به یار روبه‌رویی خود توضیح دهد تا گوشی را به تیم بغل‌دستی پاس بدهد!',
    howToPlay: [
      '۱. طبق نقشه میز دایره‌ای، هم‌تیمی‌ها روبه‌روی هم و رقبا در سمت چپ و راست شما می‌نشینند.',
      '۲. نفر اول فتیله بمب را روشن می‌کند و کلمه روی صفحه را با توضیح کلامی (بدون گفتن خود کلمه) به یار روبه‌رویی خود می‌رساند.',
      '۳. به محض اینکه یار روبه‌رو کلمه را درست گفت، بازیکن دکمه سبز «درست گفت! (رد کن به نفر بعد)» را می‌زند و گوشی را فوراً به نفر سمت راست خود (از تیم رقیب) می‌دهد.',
      '۴. این چرخش ادامه پیدا می‌کند تا تایمر بمب به صفر برسد و منفجر شود! تیمی که بمب در دستش بترکد بازنده آن دور است و تمام تیم‌های دیگر ۱ امتیاز می‌گیرند.',
    ],
    scoringAndTime: [
      'زمان بمب از ۳۰ ثانیه تا ۵ دقیقه (با دکمه‌های انتخاب سریع ۱، ۱.۵، ۲، ۳، ۴ و ۵ دقیقه) قابل تنظیم است.',
      'در ۱۵ ثانیه پایانی هشدار قرمز و صدای بوق تندشونده فعال می‌شود.',
      'قابلیت فعال‌سازی «تایمر مخفی» تا هیچ‌کس نداند بمب دقیقاً چه ثانیه‌ای منفجر می‌شود!',
    ],
    exceptionsAndFouls: [
      'گفتن خود کلمه یا هر بخشی از آن (مثلاً گفتن «آب» برای «آبسردکن») ممنوع است.',
      'گفتن حرف اول کلمه، تعداد حروف یا کلمات هم‌قافیه تقلب محسوب می‌شود.',
      'ترجمه کلمه به انگلیسی یا زبان دیگر و اشاره با دست به اشیای اتاق خطاست.',
      'در صورت خطا، تیم رقیب دکمه «تقلب کرد!» را می‌زند؛ کلمه عوض می‌شود و جریمه زمانی از تایمر کسر می‌گردد.',
    ],
    proTips: [
      'وقتی صدای بوق بمب تند می‌شود دستپاچه نشوید؛ از مترادف‌های کوتاه یا خاطرات مشترک با هم‌تیمی خود برای رساندن سریع کلمه استفاده کنید.',
    ],
  },
  {
    id: 'dowr_plus',
    name: '۲. دُور پلاس (رکوردزنی تک‌تیمی)',
    gameTitle: 'بازی دُور',
    badge: 'حداکثر کلمه در یک نوبت · هر کلمه ۱ امتیاز',
    summary:
      'در حالت «دُور پلاس»، به جای اینکه گوشی بعد از هر کلمه بین تیم‌ها بچرخد، گوشی در تمام مدت تایمر (مثلاً ۱ یا ۲ دقیقه) در دست یک تیم ۲ نفره باقی می‌ماند تا ببینند چند کلمه را می‌توانند پشت سر هم توضیح دهند و حدس بزنند!',
    howToPlay: [
      '۱. نوبت تیم اول شروع می‌شود و تایمر به حرکت درمی‌آید.',
      '۲. توضیح‌دهنده کلمات را یکی پس از دیگری برای هم‌تیمی روبه‌رویی خود توصیف می‌کند و با هر پاسخ درست، دکمه سبز را می‌زند تا ۱ امتیاز ثبت شود و کلمه بعدی بیاید.',
      '۳. پس از پایان زمان، تعداد کل کلمات صحیح آن تیم ثبت شده و در دور بعد نوبت به تیم بعدی می‌رسد.',
    ],
    scoringAndTime: [
      'هر کلمه صحیح = ۱ امتیاز مستقیم برای همان تیم.',
      'هر تیم در هر نوبت تا ۲ بار حق «رد کردن کلمه سخت» را دارد.',
    ],
    exceptionsAndFouls: [
      'در صورت زدن دکمه «تقلب کرد!» توسط رقیب، کلمه می‌سوزد و جریمه ثانیه از زمان باقی‌مانده تیم کسر می‌شود.',
    ],
    proTips: [
      'در دُور پلاس هماهنگی ذهنی دو هم‌تیمی حرف اول را می‌زند؛ جملات کوتاه و کلیدواژه‌های دقیق بگویید.',
    ],
  },
];

const PANTOMIME_FAQS = [
  {
    q: 'چگونه زمان مسابقه پانتومیم را بین خودکار و دستی (۴۵ ثانیه تا ۵ دقیقه) تغییر دهم؟',
    a: 'در صفحه «تعریف مسابقه جدید» در بخش «زمان مسابقه»، دو گزینه «خودکار» و «دستی» وجود دارد. در حالت خودکار زمان نسبت به سختی کلمه تعیین می‌شود و در حالت دستی می‌توانید با دکمه‌های + و - زمان را از ۴۵ ثانیه تا ۵ دقیقه با گام‌های ۱۵ ثانیه‌ای تنظیم کنید.',
  },
  {
    q: 'قانون کلمه طلایی ۳۰ امتیازی چیست؟',
    a: 'در پایین صفحه «انتخاب موضوع»، یک دایره طلایی ۳۰ امتیازی قرار دارد. اگر تیم شما به کلمه طلایی پاسخ درست بدهد ۳۰ امتیاز کامل می‌گیرد؛ اما در صورت دادن پاسخ غلط به کلمه طلایی، از ادامه بازی حذف خواهد شد!',
  },
  {
    q: 'چرا امتیازهای موضوع «ضرب المثل» با سایر موضوعات متفاوت است؟',
    a: 'به دلیل جذابیت و چالش بیشتر اجرای ضرب‌المثل‌های ایرانی، امتیاز موضوع ضرب‌المثل به صورت ۳، ۵ و ۷ محاسبه می‌شود، در حالی که سایر موضوعات دارای امتیازهای ۲، ۴ و ۶ هستند.',
  },
  {
    q: 'تفاوت مسابقه سرعتی، صدابازی و جنگی چیست؟',
    a: 'در مسابقه سرعتی در هر دور ۸ سوال پیاپی مطرح می‌شود. در صدابازی شما ۱ دقیقه زمان دارید تا ۵ کلمه را فقط با درآوردن صدا اجرا کنید. در مسابقه جنگی نیز چند تیم همزمان رقابت می‌کنند و هر تیمی که تایمر در نوبتش تمام شود حذف می‌گردد تا یک تیم برنده باقی بماند.',
  },
];

const DOWR_FAQS = [
  {
    q: 'چرا در بازی دُور بازیکنان باید یک‌درمیان دور یک دایره بنشینند؟',
    a: 'چون بلافاصله پس از اینکه هم‌تیمیِ روبه‌رویی شما کلمه را درست حدس زد، شما باید گوشی را به نفر بغل‌دستی خود بدهید؛ و نفر بغل‌دستی حتماً باید از تیم رقیب باشد تا نوبت به تیم آن‌ها منتقل شود!',
  },
  {
    q: 'تفاوت بازی دُور با پانتومیم چیست؟',
    a: 'در پانتومیم صحبت کردن ممنوع است و با ادا و حرکت بدن کلمه را می‌رسانید؛ اما در بازی دُور برعکس باید با صحبت کردن، توصیف سریع و دادن سرنخ کلامی (بدون گفتن خود کلمه یا اجزای آن) هم‌تیمی خود را به جواب برسانید.',
  },
  {
    q: 'در چه صورتی در بازی دُور خطای تقلب ثبت می‌شود؟',
    a: 'گفتن بخشی از کلمه (مثلاً گفتن «آتش» برای «آتش‌نشانی»)، استفاده از کلمات هم‌قافیه، ترجمه کلمه به انگلیسی یا زبان دیگر، گفتن «حرف اولش الف است» یا اشاره با دست به اشیای داخل اتاق تقلب محسوب می‌شود.',
  },
  {
    q: 'حالت تایمر مخفی بمب چگونه کار می‌کند؟',
    a: 'در این حالت عدد ثانیه‌شمار نمایش داده نمی‌شود تا هیچ‌کس نداند بمب دقیقاً چه لحظه‌ای منفجر می‌شود و فقط تندتر شدن صدای تیک‌تاک و هشدار قرمز نشان‌دهنده نزدیک شدن به لحظه انفجار است.',
  },
];

const CODENAMES_FAQS = [
  {
    q: 'سرگروه‌ها چطور نقشه رنگ‌ها را می‌بینند بدون اینکه مأموران متوجه شوند؟',
    a: 'در ابتدای نوبت هر سرگروه، ابتدا یک پرده محافظ روی جدول قرار می‌گیرد که از سرگروه می‌خواهد گوشی را طوری بگیرد که مأموران صفحه را نبینند. پس از زدن دکمه «نمایش»، سرگروه رنگ کارت‌ها را می‌بیند و به محض اینکه سرنخ خود را ثبت کند، نقشه رنگ‌ها به صورت خودکار مخفی می‌شود تا گوشی به وسط جمع برگردد.',
  },
  {
    q: 'قانون «۱ حدس اضافه» برای مأموران چگونه کار می‌کند؟',
    a: 'سرگروه در نوبت خود کارت‌های باقی‌مانده‌ی هم‌رنگ تیم خودش را لمس می‌کند تا دورشان کادر سبز بیفتد و عدد سرنخ برابر با تعداد کارت‌های انتخاب‌شده‌ی سرگروه شود. مأموران تیم در آن نوبت علاوه بر تعداد عدد سرنخ، «۱ حدس اضافه» نیز دارند تا اگر کلمه‌ای از سرنخ‌های نوبت‌های قبلی جا مانده بود بتوانند آن را هم پیدا کنند (یا با زدن دکمه پایان نوبت، ریسک نکنند و نوبت را تحویل دهند).',
  },
  {
    q: 'اگر مأموران در حین حدس زدن، کارت زرد یا کارت تیم حریف را انتخاب کنند چه می‌شود؟',
    a: 'اگر مأموران کارت هم‌رنگ تیم خودشان را پیدا کنند، می‌توانند تا سقف مجاز (عدد سرنخ + ۱ حدس اضافه) به حدس زدن ادامه دهند؛ اما به محض اینکه به خطا کارت شهروند بی‌طرف (زرد) یا کارت تیم حریف را لمس کنند، کارت رو شده و نوبت حدس زدن آن‌ها فوراً تمام می‌شود و به دست بعدی (نوبت سرگروه تیم رقیب) می‌رود.',
  },
  {
    q: 'چرا در بازی اسم رمز دکمه بازگشت به حرکت قبلی وجود ندارد؟',
    a: 'چون با لمس هر کارت، هویت و رنگ محرمانه آن کارت (مأمور آبی، مأمور قرمز، شهروند بی‌طرف یا آدمکش) برای همه آشکار می‌شود؛ بنابراین برای جلوگیری از هرگونه تقلب، پس از رو شدن کارت امکان بازگشت به عقب وجود ندارد.',
  },
  {
    q: 'چگونه زمان نوبت‌ها را در بازی اسم رمز تنظیم یا غیرفعال کنیم؟',
    a: 'هم در صفحه لابی ابتدای بازی (دکمه سوم وسط صفحه) و هم در نوار ابزار پایین صفحه در حین بازی، می‌توانید زمان هر نوبت را روی «بدون محدودیت زمان»، «۶۰ ثانیه»، «۹۰ ثانیه»، «۱۲۰ ثانیه» یا «۱۸۰ ثانیه» تنظیم کنید.',
  },
];

export const TutorialsHub: React.FC<TutorialsHubProps> = ({
  onBack,
  initialGameTab = 'spy',
}) => {
  const [gameTab, setGameTab] = useState<TutorialGameId>(initialGameTab);
  const [selectedRole, setSelectedRole] = useState<SpyRole | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<SpyScenario | null>(null);
  const [selectedModeCard, setSelectedModeCard] = useState<GameModeCardDetail | null>(null);
  const [openSpyFaqIndex, setOpenSpyFaqIndex] = useState<number | null>(0);
  const [openPantoFaqIndex, setOpenPantoFaqIndex] = useState<number | null>(0);
  const [openDowrFaqIndex, setOpenDowrFaqIndex] = useState<number | null>(0);
  const [openCodenamesFaqIndex, setOpenCodenamesFaqIndex] = useState<number | null>(0);

  const citizenRoles = SPY_ROLES.filter((r) => r.team === 'citizen');
  const spyRoles = SPY_ROLES.filter((r) => r.team === 'spy');
  const independentRoles = SPY_ROLES.filter((r) => r.team === 'independent');

  const renderStepIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flag':
        return <Flag className="w-5 h-5" />;
      case 'Users':
        return <Users className="w-5 h-5" />;
      case 'UserCheck':
        return <UserCheck className="w-5 h-5" />;
      case 'MessageSquare':
        return <MessageSquare className="w-5 h-5" />;
      case 'Lightbulb':
        return <Lightbulb className="w-5 h-5" />;
      case 'ShieldAlert':
        return <ShieldAlert className="w-5 h-5" />;
      case 'Timer':
        return <Timer className="w-5 h-5" />;
      default:
        return <Edit3 className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 pb-28">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
            مرکز آموزش بازی‌ها، کارت‌های شخصیت و سناریوها
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
            هر یک از ۴ بازی دارای بخش اختصاصی، کارت‌های تعاملی با توضیحات کامل، استثناها و قوانین است
          </p>
        </div>

        {onBack && (
          <button
            type="button"
            onClick={() => {
              SoundEngine.playClick();
              onBack();
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به بازی</span>
          </button>
        )}
      </div>

      {/* 4 Dedicated Game Tutorial Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2 rounded-2xl bg-[#E6E2D3] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 mb-6">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            setGameTab('spy');
          }}
          className={`min-h-[54px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
            gameTab === 'spy'
              ? 'bg-[#115738] dark:bg-[#D4AF37] text-white dark:text-black shadow-md'
              : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">بازی جاسوس</span>
        </button>

        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            setGameTab('pantomime');
          }}
          className={`min-h-[54px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
            gameTab === 'pantomime'
              ? 'bg-purple-800 dark:bg-[#D4AF37] text-white dark:text-black shadow-md'
              : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <Theater className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">پانتومیم (ادابازی)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            setGameTab('dowr');
          }}
          className={`min-h-[54px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
            gameTab === 'dowr'
              ? 'bg-red-600 dark:bg-[#D4AF37] text-white dark:text-black shadow-md'
              : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <Flame className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">بازی دُور</span>
        </button>

        <button
          type="button"
          onClick={() => {
            SoundEngine.playClick();
            setGameTab('codenames');
          }}
          className={`min-h-[54px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
            gameTab === 'codenames'
              ? 'bg-sky-700 dark:bg-[#D4AF37] text-white dark:text-black shadow-md'
              : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <KeyRound className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">بازی اسم رمز</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* FIELD 1: COMPLETE UNIFIED SPY GAME TUTORIAL */}
      {/* =================================================================== */}
      {gameTab === 'spy' && (
        <div className="space-y-8">
          {/* Quick Jump Anchors inside Unified Spy Tutorial */}
          <div className="rounded-3xl bg-gradient-to-l from-[#8A6D2B] to-[#115738] p-6 text-white shadow-md">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={assetUrl('assets/app/spy-cover.jpg')}
                  alt="نمایه بازی جاسوس"
                  loading="lazy"
                  decoding="async"
                  className="w-20 h-24 rounded-2xl object-cover object-top border-2 border-[#D4AF37] shadow-md shrink-0"
                />
                <div>
                  <h2 className="text-2xl font-bold">دانشنامه جامع بازی جاسوس</h2>
                  <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
                    مقدمه کامل و مثال‌های سؤال دوگزینه‌ای، کارت‌های اختصاصی ۲۴ شخصیت (با روش بازی، شرط برد، استثناها و واکنش‌ها)، ۸ سناریوی استاندارد و ۹ پرسش متداول.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-2 shrink-0">
                <a
                  href="#spy-intro-book"
                  className="px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold border border-white/20 transition"
                >
                  مقدمه و قوانین
                </a>
                <a
                  href="#spy-roles"
                  className="px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold border border-white/20 transition"
                >
                  ۲۴ شخصیت و ۸ سناریو
                </a>
                <a
                  href="#spy-faqs"
                  className="px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold border border-white/20 transition"
                >
                  سوالات متداول
                </a>
              </div>
            </div>
          </div>

          {/* Section 1.1: Gold-Framed Full Spy Introduction & Two-Choice Question Rules (Matches User Screenshots!) */}
          <section
            id="spy-intro-book"
            className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent text-center border-y border-[#D4AF37]/30">
              <h3 className="text-xl sm:text-2xl font-bold text-white">مقدمه بازی</h3>
            </div>

            <p className="text-sm sm:text-base leading-loose text-stone-200 text-justify">
              {SPY_INTRO_BOOK.introParagraph}
            </p>

            <div className="space-y-5">
              {SPY_INTRO_BOOK.stages.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#16161C] border border-white/10 p-4 sm:p-5 space-y-2.5"
                >
                  <h4 className="text-base sm:text-lg font-bold text-[#FCE79C]">{st.title}</h4>
                  <ul className="space-y-2 text-xs sm:text-sm leading-loose text-stone-200">
                    {st.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <span className="text-[#D4AF37] font-bold">*</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Victory Conditions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#13251E] border border-[#34D399]/30 p-5 space-y-2.5">
                <h4 className="text-base sm:text-lg font-bold text-[#34D399]">
                  {SPY_INTRO_BOOK.victoryConditions.citizenTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm leading-loose text-stone-200">
                  {SPY_INTRO_BOOK.victoryConditions.citizenBullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#34D399] font-bold">*</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#2A1417] border border-red-500/30 p-5 space-y-2.5">
                <h4 className="text-base sm:text-lg font-bold text-red-400">
                  {SPY_INTRO_BOOK.victoryConditions.spyTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm leading-loose text-stone-200">
                  {SPY_INTRO_BOOK.victoryConditions.spyBullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-red-400 font-bold">*</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Two-Choice Question Examples (Lettuce / کاهو Example from Screenshot!) */}
            <div className="rounded-2xl bg-[#181820] border border-[#D4AF37]/40 p-5 space-y-3">
              <h4 className="text-base sm:text-lg font-bold text-[#FCE79C]">
                {SPY_INTRO_BOOK.questionExamples.title}
              </h4>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                سؤالاتی که شهروندان از هم می‌پرسند باید به صورت دوگزینه‌ای باشد. مثلاً اگر کلمه «کاهو» است این می‌تواند نمونه‌ای از سؤالات باشد:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm leading-loose text-stone-100">
                {SPY_INTRO_BOOK.questionExamples.examples.map((ex, idx) => (
                  <li key={idx} className="p-3 rounded-xl bg-black/40 border border-white/10">
                    {ex}
                  </li>
                ))}
              </ul>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed pt-1">
                {SPY_INTRO_BOOK.questionExamples.footerNote}
              </p>
            </div>
          </section>

          {/* Section 1.2: 8 Quick Summary Cards */}
          <section id="spy-howto" className="space-y-4">
            <div className="flex items-center gap-2.5 px-1">
              <Info className="w-5 h-5 text-[#115738] dark:text-[#D4AF37]" />
              <h3 className="text-xl font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                مرور سریع ۸ مرحله اجرای بازی در اپلیکیشن
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SPY_TUTORIAL_STEPS.map((step) => (
                <div
                  key={step.id}
                  className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#DCECE4] dark:bg-[#115738]/40 text-[#115738] dark:text-[#D4AF37] flex items-center justify-center shrink-0">
                      {renderStepIcon(step.icon)}
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-[#1A1F1C] dark:text-[#F5F2EB]">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 1.3: 24 Characters & 8 Scenarios Gallery (Each opens full card modal!) */}
          <section
            id="spy-roles"
            className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-2xl"
          >
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="py-2 px-6 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent text-lg font-bold text-[#FCE79C] mb-2">
                کارت‌های مصور ۲۴ شخصیت و ۸ سناریوی بازی جاسوس
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-300">
                روی کارت هر یک از ۲۴ شخصیت یا ۸ سناریو ضربه بزنید تا کارت اختصاصی آن شامل ویژگی‌های پایه، هدف، روش و سبک بازیگری، شرط برد، استثناها، واکنش در برابر سایر نقش‌ها و سناریوهای مجاز باز شود.
              </p>
            </div>

            {/* Citizen Roles (11 Roles) */}
            <div className="mb-10">
              <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-[#1A4738] to-transparent border-y border-[#34D399]/30">
                <h4 className="text-lg sm:text-xl font-bold text-white">شهروند (۱۱ نقش)</h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {citizenRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      SoundEngine.playClick();
                      setSelectedRole(role);
                    }}
                    className="group rounded-2xl overflow-hidden bg-[#1C1C22] border-2 border-[#34D399]/40 hover:border-[#D4AF37] transition-all flex flex-col text-center cursor-pointer shadow-lg hover:-translate-y-0.5"
                  >
                    <div className="aspect-[5/6] w-full relative overflow-hidden">
                      <RolePortraitSVG roleId={role.id} team="citizen" className="w-full h-full" />
                    </div>
                    <div className="py-3 px-2 bg-[#23232A] w-full border-t border-white/10">
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                        {role.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Spy Roles (9 Roles) */}
            <div className="mb-10">
              <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-[#5E1922] to-transparent border-y border-red-500/30">
                <h4 className="text-lg sm:text-xl font-bold text-white">جاسوس (۹ نقش)</h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {spyRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      SoundEngine.playClick();
                      setSelectedRole(role);
                    }}
                    className="group rounded-2xl overflow-hidden bg-[#1C1C22] border-2 border-red-500/40 hover:border-[#D4AF37] transition-all flex flex-col text-center cursor-pointer shadow-lg hover:-translate-y-0.5"
                  >
                    <div className="aspect-[5/6] w-full relative overflow-hidden">
                      <RolePortraitSVG roleId={role.id} team="spy" className="w-full h-full" />
                    </div>
                    <div className="py-3 px-2 bg-[#23232A] w-full border-t border-white/10">
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                        {role.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Independent Roles (4 Roles) */}
            <div className="mb-10">
              <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-[#7A5C12] to-transparent border-y border-[#D4AF37]/40">
                <h4 className="text-lg sm:text-xl font-bold text-white">مستقل (۴ نقش)</h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {independentRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      SoundEngine.playClick();
                      setSelectedRole(role);
                    }}
                    className="group rounded-2xl overflow-hidden bg-[#1C1C22] border-2 border-[#D4AF37]/60 hover:border-[#FCE79C] transition-all flex flex-col text-center cursor-pointer shadow-lg hover:-translate-y-0.5"
                  >
                    <div className="aspect-[5/6] w-full relative overflow-hidden">
                      <RolePortraitSVG roleId={role.id} team="independent" className="w-full h-full" />
                    </div>
                    <div className="py-3 px-2 bg-[#23232A] w-full border-t border-white/10">
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#FCE79C] transition-colors">
                        {role.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 8 Ready Scenarios */}
            <div>
              <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-[#3B1D6E] to-transparent border-y border-purple-400/30">
                <h4 className="text-lg sm:text-xl font-bold text-white">سناریوها (۸ سناریو)</h4>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {SPY_SCENARIOS.map((scen) => (
                  <button
                    key={scen.id}
                    type="button"
                    onClick={() => {
                      SoundEngine.playClick();
                      setSelectedScenario(scen);
                    }}
                    className="group rounded-2xl overflow-hidden bg-[#1C1C22] border-2 border-purple-500/40 hover:border-[#D4AF37] transition-all flex flex-col text-center cursor-pointer shadow-lg hover:-translate-y-0.5"
                  >
                    <div className="aspect-[5/6] w-full relative overflow-hidden">
                      <RolePortraitSVG roleId={scen.id} team="scenario" className="w-full h-full" />
                    </div>
                    <div className="py-3 px-2 bg-[#23232A] w-full border-t border-white/10">
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                        {scen.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Section 1.4: 9 Spy FAQs Accordion */}
          <section
            id="spy-faqs"
            className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-xl"
          >
            <div className="py-2.5 mb-6 text-center rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent">
              <h3 className="text-xl font-bold text-[#FCE79C]">
                سوالات متداول بازی جاسوس (۹ پرسش کلیدی)
              </h3>
            </div>

            <div className="space-y-3">
              {SPY_FAQS.map((item, idx) => {
                const isOpen = openSpyFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#18181F] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setOpenSpyFaqIndex(isOpen ? null : idx);
                      }}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-white/5 transition"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm sm:text-base font-bold text-[#FCE79C] leading-snug">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#D4AF37] shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 text-sm text-stone-300 leading-relaxed border-t border-white/10">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* FIELD 2: DEDICATED PANTOMIME (ADABAZI) TUTORIAL & INTERACTIVE CARDS */}
      {/* =================================================================== */}
      {gameTab === 'pantomime' && (
        <div className="space-y-6">
          {/* Top Pantomime Hero Banner */}
          <div className="rounded-3xl bg-gradient-to-l from-purple-900 to-[#3B0764] p-6 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <PantomimeCrestSVG className="w-20 h-20 shrink-0" />
              <div>
                <h2 className="text-2xl font-bold">دانشنامه کامل پانتومیم (ادابازی ایرانی)</h2>
                <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
                  روی هر یک از ۶ کارت سناریوی پانتومیم ضربه بزنید تا کارت کامل قوانین، نحوه امتیازدهی، استثناها و تکنیک‌های بازیگری آن باز شود.
                </p>
              </div>
            </div>
          </div>

          {/* 6 Interactive Pantomime Scenario Cards */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-6 shadow-xl">
            <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-purple-900/60 to-transparent border-y border-purple-400/30">
              <h3 className="text-lg sm:text-xl font-bold text-[#FCE79C]">
                ۱. کارت‌های ۶ سناریوی پانتومیم (برای مشاهده جزئیات کامل روی هر کارت کلیک کنید)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PANTOMIME_MODE_CARDS.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    setSelectedModeCard(card);
                  }}
                  className="text-right p-5 rounded-2xl bg-[#181822] border-2 border-purple-500/40 hover:border-[#D4AF37] transition-all flex flex-col justify-between gap-3 cursor-pointer shadow-lg hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-1 rounded-lg bg-purple-900/60 text-purple-200 text-xs font-bold border border-purple-400/30">
                        {card.badge}
                      </span>
                      <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>مشاهده کارت کامل</span>
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-white mb-1.5">
                      {idx + 1}. {card.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-300 leading-relaxed line-clamp-3">
                      {card.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Pantomime Rules & Fouls */}
          <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-6">
            <h3 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertOctagon className="w-5 h-5" />
              <span>۲. قوانین داوری، زبان اشاره استاندارد و خطاهای غیرمجاز</span>
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-700 dark:text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong>شمارش تعداد کلمات:</strong> در ابتدای اجرا، برنامه به صورت خودکار تعداد کلمات عبارت یا ضرب‌المثل را بالای کارت نمایش می‌دهد و اجراکننده می‌تواند با انگشت تعداد کلمات را به هم‌تیمی‌هایش نشان دهد.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-700 dark:text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong>قراردادهای حرکتی مجاز:</strong> چرخاندن دست به معنای «مترادف یا شبیه این کلمه»، باز و بسته کردن دو انگشت مثل قیچی به معنای «کوتاه کردن یا بخشی از کلمه» و اشاره به ساعد دست به معنای «کلمه اول، دوم یا سوم» کاملاً مجاز است.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-700 dark:text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong>خطای لب زدن و حرف زدن:</strong> اجراکننده به هیچ وجه حق ندارد کلمات را لب بزند، حروف الفبا را در هوا بنویسد یا صدایی تولید کند (به جز در حالت صدابازی).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-700 dark:text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong>خطای اشاره مستقیم به اشیای اتاق:</strong> اگر کلمه «ساعت» یا «تلویزیون» است، اشاره مستقیم به ساعت یا تلویزیون موجود در اتاق خطاست و تیم رقیب می‌تواند با دکمه «ثبت خطا» ۱ امتیاز کسر کند یا نوبت را بسوزاند.
                </span>
              </li>
            </ul>
          </div>

          {/* Pantomime FAQs */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-xl">
            <h3 className="text-xl font-bold text-[#FCE79C] mb-5 text-center">
              ۳. سوالات متداول پانتومیم (ادابازی)
            </h3>
            <div className="space-y-3">
              {PANTOMIME_FAQS.map((item, idx) => {
                const isOpen = openPantoFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#18181F] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setOpenPantoFaqIndex(isOpen ? null : idx);
                      }}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-white/5 transition"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#FCE79C]">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#D4AF37] shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 text-sm text-stone-300 leading-relaxed border-t border-white/10">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FIELD 3: DEDICATED DOWR (BOMB & DOWR PLUS) TUTORIAL & CARDS */}
      {/* =================================================================== */}
      {gameTab === 'dowr' && (
        <div className="space-y-6">
          {/* Top Dowr Hero Banner */}
          <div className="rounded-3xl bg-gradient-to-l from-red-800 to-red-950 p-6 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <DowrBombSVG className="w-20 h-20 shrink-0" />
              <div>
                <h2 className="text-2xl font-bold">دانشنامه کامل بازی دُور (Dowr & Dowr Plus)</h2>
                <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
                  روی هر یک از کارت‌های حالت بازی دُور ضربه بزنید تا شرح کامل قوانین چرخش گوشی، امتیازدهی، استثناها و تکنیک‌های برد آن باز شود.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Dowr Mode Cards */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-6 shadow-xl">
            <div className="py-2.5 mb-5 text-center rounded-xl bg-gradient-to-r from-transparent via-red-900/60 to-transparent border-y border-red-400/30">
              <h3 className="text-lg sm:text-xl font-bold text-[#FCE79C]">
                ۱. کارت‌های سناریوی بازی دُور (برای مشاهده کارت کامل روی هر مورد کلیک کنید)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DOWR_MODE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    SoundEngine.playClick();
                    setSelectedModeCard(card);
                  }}
                  className="text-right p-5 rounded-2xl bg-[#181822] border-2 border-red-500/40 hover:border-[#D4AF37] transition-all flex flex-col justify-between gap-3 cursor-pointer shadow-lg hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-1 rounded-lg bg-red-900/60 text-red-200 text-xs font-bold border border-red-400/30">
                        {card.badge}
                      </span>
                      <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>مشاهده کارت کامل</span>
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-white mb-1.5">
                      {card.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                      {card.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Forbidden Cheating Rules in Dowr */}
          <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-6">
            <h3 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 text-red-600 dark:text-red-400">
              <EyeOff className="w-5 h-5" />
              <span>۲. خطاها و تقلب‌های ممنوعه در بازی دُور</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              <li>
                • <strong>گفتن خود کلمه یا بخشی از آن:</strong> مثلاً اگر کلمه «کتابخانه» است، گفتن «کتاب» یا «خانه» خطاست و رقیب دکمه «تقلب کرد» را می‌زند.
              </li>
              <li>
                • <strong>کلمات هم‌قافیه یا حروف اول:</strong> گفتن اینکه «حرف اولش س است» یا «وزنش مثل فلان کلمه است» ممنوع است.
              </li>
              <li>
                • <strong>ترجمه به زبان دیگر:</strong> گفتن معادل انگلیسی، عربی یا محلی کلمه ممنوع است.
              </li>
              <li>
                • <strong>توقف بازی و تار شدن کلمه:</strong> اگر وسط بازی نیاز به توقف تایمر باشد، دکمه «توقف و تار کردن» کلمه روی صفحه را مات می‌کند تا کسی در زمان توقف تقلب نکند.
              </li>
            </ul>
          </div>

          {/* Dowr FAQs */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-xl">
            <h3 className="text-xl font-bold text-[#FCE79C] mb-5 text-center">
              ۳. سوالات متداول بازی دُور
            </h3>
            <div className="space-y-3">
              {DOWR_FAQS.map((item, idx) => {
                const isOpen = openDowrFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#18181F] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setOpenDowrFaqIndex(isOpen ? null : idx);
                      }}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-white/5 transition"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#FCE79C]">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#D4AF37] shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 text-sm text-stone-300 leading-relaxed border-t border-white/10">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FIELD 4: DEDICATED CODENAMES (اسم رمز) TUTORIAL, TABLE & CARDS */}
      {/* =================================================================== */}
      {gameTab === 'codenames' && (
        <div className="space-y-6">
          {/* Top Codenames Hero Banner with Official Box Cover Art */}
          <div className="rounded-3xl bg-gradient-to-l from-red-900 via-slate-900 to-sky-900 p-6 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-5 border border-[#D4AF37]/40">
            <div className="flex items-center gap-4">
              <img
                src={assetUrl('assets/app/codenames-box.jpg')}
                alt="جعبه بازی اسم رمز"
                loading="lazy"
                decoding="async"
                className="w-24 h-28 rounded-2xl object-cover border-2 border-[#D4AF37] shadow-md shrink-0"
              />
              <div>
                <h2 className="text-2xl font-bold text-[#FCE79C]">
                  دانشنامه جامع بازی اسم رمز
                </h2>
                <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
                  شامل راهنمای کامل تصویری مراحل بازی، قوانین <strong>جدول ۵×۵ (۲۵ کارت) و ۵×۴ (۲۰ کارت)</strong>، نحوه مشاهده محرمانه نقشه توسط سرگروه، انتخاب کارت‌های هدف با کادر سبز و قانون ۱ حدس اضافه برای مأموران.
                </p>
              </div>
            </div>
          </div>

          {/* Section 0: Step-by-Step Visual Walkthrough of the Official Mobile Codenames UI */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-6 shadow-xl space-y-5">
            <div className="py-2.5 text-center rounded-xl bg-gradient-to-r from-transparent via-amber-900/50 to-transparent border-y border-[#D4AF37]/40">
              <h3 className="text-lg sm:text-xl font-bold text-[#FCE79C]">
                راهنمای تصویری گام‌به‌گام محیط بازی اسم رمز
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1: 4-Corner Setup Lobby & 5x5 / 5x4 / Timer Picker */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-1-lobby.jpg')}
                  alt="لابی انتخاب شخصیت‌ها و چینش ۵×۵ یا ۵×۴"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-[11px] font-bold mb-1">
                    گام اول · لابی چهارگوشه، چینش کارت‌ها و زمان
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    تنظیم سرگروه‌ها، مأموران، ابعاد جدول (۵×۵ یا ۵×۴) و زمان نوبت
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    در ۴ گوشه صفحه، سرگروه و مأمور تیم آبی (سمت چپ) و سرگروه و مأمور تیم قرمز (سمت راست) قرار دارند. از دکمه‌های میانی می‌توانید چینش <strong>۵×۵ یا ۵×۴</strong>، تیم شروع‌کننده و زمان هر نوبت را تعیین کنید.
                  </p>
                </div>
              </div>

              {/* Step 2: 6 Official Characters Gallery */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-2-avatars.jpg')}
                  alt="گالری ۶ کاراکتر رسمی اسم رمز"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-bold mb-1">
                    گام دوم · انتخاب آواتار شخصیت‌ها
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    انتخاب چهره سرگروه و مأمور از میان ۶ شخصیت رسمی بازی
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    با ضربه زدن روی تصویر هر سرگروه یا مأمور، پنجره انتخاب ۶ کاراکتر رسمی باز می‌شود که در آن می‌توانید چهره دلخواه خود را با کادر سبز انتخاب کنید و نام بازیکن را بنویسید.
                  </p>
                </div>
              </div>

              {/* Step 3: Pass-Device Privacy Curtain */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-3-curtain.jpg')}
                  alt="پرده محافظ سرگروه"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[11px] font-bold mb-1">
                    گام سوم · پرده محافظ سرگروه
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    مخفی نگه داشتن صفحه پیش از دیدن نقشه توسط سرگروه
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    در ابتدای نوبت هر تیم، کادر محافظ با آیکون چشم بسته روی جدول قرار می‌گیرد و از سرگروه می‌خواهد ابتدا گوشی را طوری بگیرد که مأموران صفحه را نبینند و سپس دکمه <strong>«نمایش نقشه»</strong> را لمس کند.
                  </p>
                </div>
              </div>

              {/* Step 4: Spymaster Key Map & Lime-Green Target Marking */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-4-spymaster.jpg')}
                  alt="دیدن نقشه توسط سرگروه و علامت‌گذاری کارت‌های هدف"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-lime-500/20 text-lime-300 text-[11px] font-bold mb-1">
                    گام چهارم · نقشه سرگروه و انتخاب کارت‌های هم‌رنگ
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    مشاهده رنگ کارت‌ها، انتخاب کارت‌های خودی با کادر سبز و ثبت سرنخ
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    سرگروه رنگ واقعی تمام ۲۵ (یا ۲۰) کارت کلمات را می‌بیند. با لمس کارت‌های هم‌رنگ تیم خود، دور آن‌ها <strong>کادر سبز فسفری</strong> می‌افتد و عدد سرنخ دقیقاً برابر با تعداد کارت‌های انتخاب‌شده تنظیم می‌شود!
                  </p>
                </div>
              </div>

              {/* Step 5: Operative Guessing */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-5-operative.jpg')}
                  alt="نوبت حدس مأموران و کارت‌های آشکارشده"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[11px] font-bold mb-1">
                    گام پنجم · حدس مأموران و قانون ۱ حدس اضافه
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    پیدا کردن کارت‌های خودی (عدد سرنخ + ۱ حدس اضافه)
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    پس از ارسال سرنخ، نقشه رنگ‌ها مخفی شده و گوشی وسط جمع قرار می‌گیرد. مأموران به تعداد عدد سرنخ به علاوه <strong>۱ حدس اضافه</strong> می‌توانند کارت‌ها را لمس کنند؛ در صورت حدس اشتباه، نوبت فوراً به دست بعدی می‌رود.
                  </p>
                </div>
              </div>

              {/* Step 6: Victory Banner */}
              <div className="rounded-2xl bg-[#16161F] border border-white/15 p-4 flex flex-col justify-between gap-3">
                <img
                  src={assetUrl('assets/app/tut-cn-6-victory.jpg')}
                  alt="پایان بازی و اعلام تیم برنده"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover rounded-xl border border-[#D4AF37]/40"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-500/20 text-[#FCE79C] text-[11px] font-bold mb-1">
                    گام ششم · پایان مأموریت و اعلام تیم برنده
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    پیدا کردن تمام مأموران خودی یا شکار شدن توسط آدمکش
                  </h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    هر تیمی که زودتر تمام کارت‌های هم‌رنگ خود را پیدا کند برنده می‌شود! همچنین اگر تیمی کارت مشکی آدمکش را لمس کند، درجا بازنده شده و می‌توانید بلافاصله «بازی مجدد» را آغاز کنید.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Guide Showcase of Revealed Agent & Innocent Bystander Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-4 shadow-xl flex flex-col justify-between">
              <img
                src={assetUrl('assets/app/codenames-cards-sample.jpg')}
                alt="کارت‌های شخصیت‌های شهروند بی‌طرف و مأموران مخفی"
                loading="lazy"
                decoding="async"
                className="w-full h-52 object-contain bg-white rounded-2xl border border-white/15 mb-3"
              />
              <div>
                <h3 className="text-base font-bold text-[#FCE79C]">
                  کارت‌های شهروند بی‌طرف و مأموران آبی و قرمز
                </h3>
                <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                  هنگامی که مأموران یک کلمه را روی جدول لمس می‌کنند، روی آن کلمه یکی از کارت‌های شخصیت بازی قرار می‌گیرد: مأموران تیم آبی و قرمز، یا شهروندان بی‌طرف (سگ نگهبان، مرد کتاب‌خوان یا مادربزرگ با شیرینی) که نوبت حدس تیم را به پایان می‌رسانند.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-4 shadow-xl flex flex-col justify-between">
              <img
                src={assetUrl('assets/app/tut-cn-5-operative.jpg')}
                alt="جدول ۵×۵ کلمات و کارت‌های آشکارشده در جریان بازی"
                loading="lazy"
                decoding="async"
                className="w-full h-52 object-cover rounded-2xl border border-white/15 mb-3"
              />
              <div>
                <h3 className="text-base font-bold text-[#FCE79C]">
                  جدول ۵×۵ اسامی و کلمات در جریان بازی
                </h3>
                <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                  کارت‌های کلمات در جدول ۵×۵ (یا ۵×۴) چیده می‌شوند و با هر حدس درست، تصویر مأمور آن تیم جایگزین کارت کلمه می‌شود. با زدن دکمه «مشاهده کلمات زیر کارت‌های باز» می‌توانید همچنان کلمات زیر آن‌ها را ببینید.
                </p>
              </div>
            </div>
          </div>

          {/* Section 1: Official 5x5 (25-Card) and 5x4 (20-Card) Table Distribution */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-6 shadow-xl space-y-4">
            <h3 className="text-lg sm:text-xl font-bold text-[#FCE79C]">
              ۱. مقایسه جدول ۵×۵ (۲۵ کارت) و جدول ۵×۴ (۲۰ کارت)
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              در لابی بازی می‌توانید ابعاد جدول کلمات را بین ۵×۵ و ۵×۴ انتخاب کنید. توزیع کارت‌ها در هر دو چیدمان به شرح زیر است:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-right border-collapse">
                <thead>
                  <tr className="bg-white/10 text-[#FCE79C] border-b border-[#D4AF37]/40">
                    <th className="p-3 rounded-tr-xl">نوع کارت در نقشه رمز</th>
                    <th className="p-3 text-center">جدول ۵×۵ (۲۵ کارت)</th>
                    <th className="p-3 text-center">جدول ۵×۴ (۲۰ کارت)</th>
                    <th className="p-3 rounded-tl-xl">توضیح و پیامد لمس کارت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-stone-200">
                  <tr className="bg-red-950/30">
                    <td className="p-3 font-bold text-red-300">تیم شروع‌کننده (آبی یا قرمز)</td>
                    <td className="p-3 text-center font-black text-white">۹ کارت</td>
                    <td className="p-3 text-center font-black text-amber-300">۸ کارت</td>
                    <td className="p-3">تیمی که بازی را آغاز می‌کند باید این تعداد کارت خود را زودتر پیدا کند.</td>
                  </tr>
                  <tr className="bg-sky-950/30">
                    <td className="p-3 font-bold text-sky-300">تیم دوم (قرمز یا آبی)</td>
                    <td className="p-3 text-center font-black text-white">۸ کارت</td>
                    <td className="p-3 text-center font-black text-amber-300">۷ کارت</td>
                    <td className="p-3">تیمی که دوم نوبتش می‌شود باید این تعداد کارت خود را پیدا کند.</td>
                  </tr>
                  <tr className="bg-amber-950/20">
                    <td className="p-3 font-bold text-amber-200">شهروند بی‌طرف (رهگذر بی‌گناه)</td>
                    <td className="p-3 text-center font-black text-white">۷ کارت</td>
                    <td className="p-3 text-center font-black text-amber-300">۴ کارت</td>
                    <td className="p-3">متعلق به هیچ تیمی نیست؛ لمس آن فقط نوبت حدس تیم شما را فوراً تمام می‌کند.</td>
                  </tr>
                  <tr className="bg-zinc-900">
                    <td className="p-3 font-bold text-red-400">آدمکش (قاتل / کارت سیاه ☠)</td>
                    <td className="p-3 text-center font-black text-red-400">۱ کارت</td>
                    <td className="p-3 text-center font-black text-red-400">۱ کارت</td>
                    <td className="p-3 font-bold text-red-300">
                      خط قرمز بازی! هر تیمی این کارت را لمس کند درجا بازنده کل بازی می‌شود!
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2 & 3: Spymaster Clue Rules & Guessing Rules (With Extra Guess Rule) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-6 space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#115738] dark:text-[#FCE79C]">
                ۲. قوانین سرنخ دادن سرگروه (انتخاب کارت‌ها + یک کلمه)
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                <li>
                  • <strong>انتخاب کارت‌های هم‌رنگ:</strong> سرگروه در نوبت خود کارت‌های هم‌رنگ تیمش را لمس می‌کند تا دورشان <strong>کادر سبز</strong> بیفتد؛ عدد سرنخ دقیقاً برابر با تعداد کارت‌های انتخاب‌شده‌ی سرگروه می‌شود.
                </li>
                <li>
                  • <strong>ساختار سرنخ:</strong> فقط <strong>«یک کلمه بدون فاصله»</strong> که میان کارت‌های انتخاب‌شده ارتباط معنایی ایجاد کند (مثلاً: «پرواز» برای ۲ کارت انتخاب‌شده).
                </li>
                <li>
                  • <strong>سرنخ‌های ممنوعه و خطای سرگروه:</strong> استفاده از چند کلمه، گفتن خود کلمات روی زمین یا هم‌ریشه آن‌ها ممنوع است. در صورت خطای شفاهی سرگروه، با زدن دکمه «خطای سرگروه» نوبت می‌سوزد و تیم رقیب ۱ کارت پاداش می‌گیرد.
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-[#F2EFF7] dark:bg-[#16161D] border border-[#E2DEC9] dark:border-[#D4AF37]/30 p-6 space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#115738] dark:text-[#FCE79C]">
                ۳. قوانین حدس زدن مأموران (قانون ۱ حدس اضافه)
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                <li>
                  • <strong>قانون ۱ حدس اضافه (عدد سرنخ + ۱):</strong> مأموران در هر نوبت علاوه بر تعداد کارت‌هایی که سرگروه انتخاب کرده (عدد سرنخ)، در صورت درست بودن تمام حدس‌ها <strong>۱ حدس اضافه</strong> هم دارند تا کلمات جامانده از سرنخ‌های قبلی خود را پیدا کنند!
                </li>
                <li>
                  • <strong>توقف داوطلبانه و تحویل نوبت:</strong> مأموران هر زمان که شک داشتند می‌توانند ریسک نکنند و با زدن دکمه «پایان حدس و تحویل نوبت» در نوار پایین، نوبت را به تیم مقابل بدهند.
                </li>
                <li>
                  • <strong>خطا در انتخاب کارت:</strong> اگر مأموران کارت شهروند بی‌طرف (زرد) یا کارت تیم حریف را لمس کنند، نوبتشان فوراً تمام شده و به دست بعدی می‌رود؛ و اگر کارت مشکی آدمکش را بزنند درجا بازنده می‌شوند.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 4: Codenames FAQs */}
          <div className="rounded-3xl bg-[#0D0D0F] text-[#F5F2EB] border-2 border-[#D4AF37] p-5 sm:p-8 shadow-xl">
            <h3 className="text-xl font-bold text-[#FCE79C] mb-5 text-center">
              ۴. سوالات متداول بازی اسم رمز
            </h3>
            <div className="space-y-3">
              {CODENAMES_FAQS.map((item, idx) => {
                const isOpen = openCodenamesFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#18181F] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playClick();
                        setOpenCodenamesFaqIndex(isOpen ? null : idx);
                      }}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-white/5 transition"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#FCE79C]">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#D4AF37] shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 text-sm text-stone-300 leading-relaxed border-t border-white/10">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULL-SCREEN GOLD-FRAMED ROLE DETAIL MODAL (MATCHES SCREENSHOTS!) */}
      {/* =================================================================== */}
      {selectedRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRole(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl overflow-hidden border-[3px] border-[#D4AF37] bg-[#0D0D0F] text-white shadow-xl my-auto max-h-[90dvh] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setSelectedRole(null)}
              aria-label="بستن کارت نقش"
              className="absolute top-3 left-3 z-20 w-10 h-10 rounded-full bg-black/80 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center cursor-pointer hover:bg-black transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Gold Card Body with Artwork + Textured Overlay */}
            <div className="overflow-y-auto">
              <div className="relative aspect-[5/5] w-full overflow-hidden bg-[#121614]">
                <RolePortraitSVG
                  roleId={selectedRole.id}
                  team={selectedRole.team}
                  className="w-full h-full"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D0D0F] via-[#0D0D0F]/75 to-transparent pointer-events-none" />
              </div>

              <div className="px-6 pb-8 -mt-6 relative z-10 space-y-5 text-right leading-loose">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    نقش: {selectedRole.name}
                  </h3>
                </div>

                {/* ویژگی‌های پایه */}
                <div className="space-y-1 text-sm sm:text-base text-stone-100">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">
                    ویژگی‌های پایه:
                  </div>
                  <div>- نقش مخفی: {selectedRole.isSecretLabel}</div>
                  <div>- دسترسی به کلمه رمز: {selectedRole.wordAccessLabel}</div>
                  <div>- تیم: {selectedRole.teamLabel}</div>
                  <div>- توانایی خاص: {selectedRole.ability}</div>
                </div>

                {/* هدف */}
                <div className="space-y-1 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">هدف:</div>
                  <p className="text-stone-200 leading-loose">{selectedRole.goal}</p>
                </div>

                {/* روش و سبک بازی */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">
                    روش و سبک بازی:
                  </div>
                  <div className="space-y-2 text-stone-200">
                    {selectedRole.playStyle.map((item, idx) => (
                      <div key={idx}>- {item}</div>
                    ))}
                  </div>
                </div>

                {/* شرط برد */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">شرط برد:</div>
                  <div className="space-y-1.5 text-stone-200">
                    {selectedRole.winCondition.map((item, idx) => (
                      <div key={idx}>- {item}</div>
                    ))}
                  </div>
                </div>

                {/* استثناها و محدودیت‌ها */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">
                    استثناها و محدودیت‌ها:
                  </div>
                  <div className="space-y-1.5 text-stone-200">
                    {selectedRole.exceptions.map((item, idx) => (
                      <div key={idx}>- {item}</div>
                    ))}
                  </div>
                </div>

                {/* واکنش در برابر سایر نقش‌ها */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">
                    واکنش در برابر سایر نقش‌ها:
                  </div>
                  <div className="space-y-1.5 text-stone-200">
                    {selectedRole.interactions.map((item, idx) => (
                      <div key={idx}>- {item}</div>
                    ))}
                  </div>
                </div>

                {/* سناریوهای پیشنهادی و نکته */}
                <div className="space-y-2 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div>
                    <span className="font-bold text-[#FCE79C]">حضور در سناریوهای: </span>
                    <span>{selectedRole.allowedScenarios.join('، ')}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[#FCE79C]">حداقل تعداد بازیکنان: </span>
                    <span>{selectedRole.minPlayers} نفر</span>
                  </div>
                  {selectedRole.note && (
                    <div className="p-3.5 rounded-2xl bg-white/5 border border-[#D4AF37]/40 text-xs sm:text-sm text-[#FCE79C] mt-2">
                      <strong>نکته کلیدی: </strong>
                      {selectedRole.note}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULL-SCREEN GOLD-FRAMED SCENARIO DETAIL MODAL (MATCHES SCREENSHOTS!) */}
      {/* =================================================================== */}
      {selectedScenario && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedScenario(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl overflow-hidden border-[3px] border-[#D4AF37] bg-[#14101C] text-white shadow-xl my-auto max-h-[90dvh] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setSelectedScenario(null)}
              aria-label="بستن کارت سناریو"
              className="absolute top-3 left-3 z-20 w-10 h-10 rounded-full bg-black/80 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center cursor-pointer hover:bg-black transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto">
              <div className="relative aspect-[5/5] w-full overflow-hidden bg-[#161224]">
                <RolePortraitSVG
                  roleId={selectedScenario.id}
                  team="scenario"
                  className="w-full h-full"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#14101C] via-[#14101C]/80 to-transparent pointer-events-none" />
              </div>

              <div className="px-6 pb-8 -mt-6 relative z-10 space-y-5 text-right leading-loose">
                <h3 className="text-2xl sm:text-3xl font-bold text-white">
                  {selectedScenario.name}
                </h3>

                {/* شرح سناریو */}
                <div className="space-y-1 text-sm sm:text-base text-stone-100">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">شرح سناریو:</div>
                  <p className="text-stone-200 leading-loose">{selectedScenario.description}</p>
                </div>

                {/* روش بازی */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">روش بازی:</div>
                  <div className="space-y-2 text-stone-200">
                    {selectedScenario.howToPlay.map((step, idx) => (
                      <div key={idx}>{step}</div>
                    ))}
                  </div>
                </div>

                {/* پیشنهاد تعداد بازیکنان و نقش‌های مجاز/غیرمجاز */}
                <div className="space-y-2 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div>
                    <span className="font-bold text-[#FCE79C]">پیشنهاد تعداد بازیکنان: </span>
                    <span>{selectedScenario.recommendedPlayers}</span>
                  </div>
                  <div className="font-bold text-[#FCE79C] pt-2">نقش‌های مجاز/غیرمجاز:</div>
                  <div>
                    <span className="font-bold text-emerald-400">حتماً باید باشند: </span>
                    <span>{selectedScenario.requiredRolesLabel}</span>
                  </div>
                  <div>
                    <span className="font-bold text-red-400">نقش‌های ممنوع: </span>
                    <span>{selectedScenario.forbiddenRolesLabel}</span>
                  </div>
                </div>

                {/* نکته کلیدی */}
                <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                  <div className="font-bold text-[#FCE79C] text-base sm:text-lg">نکته کلیدی:</div>
                  <p className="text-stone-200 leading-loose">{selectedScenario.keyTip}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULL-SCREEN GOLD-FRAMED PANTOMIME / DOWR MODE CARD MODAL */}
      {/* =================================================================== */}
      {selectedModeCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedModeCard(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl overflow-hidden border-[3px] border-[#D4AF37] bg-[#0D0D0F] text-white shadow-xl my-auto max-h-[90dvh] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setSelectedModeCard(null)}
              aria-label="بستن کارت آموزش"
              className="absolute top-3 left-3 z-20 w-10 h-10 rounded-full bg-black/80 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center cursor-pointer hover:bg-black transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto p-6 space-y-5 text-right leading-loose">
              <div className="pt-2">
                <span className="px-3 py-1 rounded-lg bg-[#D4AF37]/20 text-[#FCE79C] text-xs font-bold border border-[#D4AF37]/40">
                  {selectedModeCard.gameTitle} · {selectedModeCard.badge}
                </span>
                <h3 className="text-2xl font-bold text-white mt-3">{selectedModeCard.name}</h3>
              </div>

              <div className="space-y-1 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                <div className="font-bold text-[#FCE79C]">شرح حالت بازی:</div>
                <p className="text-stone-200 leading-loose">{selectedModeCard.summary}</p>
              </div>

              <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                <div className="font-bold text-[#FCE79C]">روش و مراحل اجرا:</div>
                <div className="space-y-2 text-stone-200">
                  {selectedModeCard.howToPlay.map((step, idx) => (
                    <div key={idx}>{step}</div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                <div className="font-bold text-[#FCE79C]">قوانین زمان و امتیازدهی:</div>
                <div className="space-y-1.5 text-stone-200">
                  {selectedModeCard.scoringAndTime.map((st, idx) => (
                    <div key={idx}>- {st}</div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                <div className="font-bold text-[#FCE79C]">استثناها و خطاهای داوری:</div>
                <div className="space-y-1.5 text-stone-200">
                  {selectedModeCard.exceptionsAndFouls.map((ex, idx) => (
                    <div key={idx}>- {ex}</div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-sm sm:text-base text-stone-100 border-t border-white/10 pt-4">
                <div className="font-bold text-[#FCE79C]">تکنیک‌های حرفه‌ای برد:</div>
                <div className="space-y-1.5 text-stone-200">
                  {selectedModeCard.proTips.map((tip, idx) => (
                    <div key={idx}>- {tip}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
