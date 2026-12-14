// غيّر رقم واتساب إلى رقم المطعم الدولي بالأرقام فقط، بدون + أو مسافات.
const WHATSAPP_NUMBER = '967700007400';
const STORE = { name: 'لقمة', currency: 'ر.ي' };
const CATEGORIES = { burgers: 'برجر', chicken: 'دجاج', sides: 'إضافات', drinks: 'مشروبات' };
// عدّل الوجبات هنا. اترك id فريدًا بالإنجليزية والسعر رقمًا بدون وحدة.
const MENU = [
  { id:'smash-combo', category:'burgers', name:'وجبة سماش دبل', price:4500, image:'assets/smash.jpg', alt:'برجر بطبقتين مع بطاطس', size:'قطعتا لحم، ٩٠ جم لكل قطعة + بطاطس وسط', description:'طبقتان من اللحم المشوي، شيدر ذائب، وصوص لقمة مع بطاطس مقرمشة.', ingredients:['لحم بقري', 'جبنة شيدر', 'خبز برجر', 'صوص لقمة', 'بطاطس'], label:'اختيار لقمة' },
  { id:'crispy-tenders', category:'chicken', name:'تندرز كريسبي', price:3600, image:'assets/chicken.jpg', alt:'طبق قطع دجاج مقرمشة مع صوص', size:'٥ قطع دجاج + صوص غمس', description:'قطع دجاج بتتبيلة خفيفة، بطبقة مقرمشة وصوص غمس كريمي.', ingredients:['قطع دجاج', 'تتبيلة خفيفة', 'صوص غمس'] },
  { id:'loaded-fries', category:'sides', name:'بطاطس بالجبنة', price:1600, image:'assets/fries.jpg', alt:'بطاطس مقلية بالجبنة والأعشاب', size:'حجم وسط، ١٨٠ جم', description:'بطاطس ذهبية مقرمشة مع جبنة مبشورة ورشة أعشاب.', ingredients:['بطاطس', 'جبنة مبشورة', 'أعشاب'] },
  { id:'classic-burger', category:'burgers', name:'برجر كلاسيك', price:3200, image:'assets/burger.jpg', alt:'برجر لحم وخضار طازجة بخبز ذهبي', size:'قطعة لحم واحدة، ١٢٠ جم', description:'برجر لحم مشوي مع جبنة وخس وطماطم وبصل في خبز طري.', ingredients:['لحم بقري', 'جبنة', 'خس وطماطم', 'بصل', 'خبز برجر'] },
  { id:'crunch-salad', category:'sides', name:'سلطة لقمة', price:1800, image:'assets/side.jpg', alt:'وعاء سلطة خضار وحمص وأفوكادو', size:'وعاء وسط، ٢٥٠ جم', description:'خضار ملونة مع حمص وأفوكادو وتتبيلة خفيفة.', ingredients:['خضار مشكلة', 'حمص', 'أفوكادو', 'تتبيلة'] },
  { id:'cookie-shake', category:'drinks', name:'ميلك شيك كوكيز', price:1900, image:'assets/shake.jpg', alt:'ميلك شيك بالشوكولاتة مع قطعة بسكويت', size:'كوب، ٣٥٠ مل', description:'ميلك شيك بارد بالشوكولاتة والكوكيز.', ingredients:['حليب', 'شوكولاتة', 'كوكيز'] }
];
