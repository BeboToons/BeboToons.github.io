/* ============================================================================
   VAYRO — CATALOGUE DATA
   ----------------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT TO CHANGE THE STORE.

   To add a product, copy one block from `products` below and change the values.
   To remove one, delete its block. Order in this file = order on the site
   (unless the shopper picks a different sort on the collection page).

   FIELD GUIDE
   -----------
   slug            the product's identifier used for its local product page
   category        must match one of the `id`s in `categories` below
   name_en/name_ar product name shown in English / Arabic
   price           number in EGP, no commas, no currency symbol
   compareAt       optional old price for a struck-through sale price (or null)
   image           main photo filename in this folder, e.g. foo.webp
   imageAlt_en/ar  what the photo shows (for screen readers)
   short_en/ar     one line shown under the name on the product page
   desc_en/ar      the paragraph in the "Description" accordion
   fit_en/ar       the fit note, e.g. "Relaxed fit — size down for a closer cut"
   details_en/ar   array of bullet lines in the "Details" accordion
   fabric_en/ar    the "Fabric & care" accordion text
   sizes           available sizes, in display order
   soldOut         sizes shown but disabled (empty array if none)
   featured        true = appears in "The Edit" on the home page
   isNew           true = shows a "New" tag and sorts first under "Newest"

   IMAGES: drop a new photo beside this file and set `image` to its filename.
   Use a portrait photo around 1000 x 1250 px (4:5) for the best crop.
   ========================================================================== */

window.VAYRO_DATA = {
  brand: {
    name: 'VAYRO',
    tagline_en: 'Quiet clothes. Made in Egypt.',
    tagline_ar: 'ملابس هادية. مصنوعة في مصر.',
    // Orders are sent to this WhatsApp number (country code, no + or spaces).
    // Leave it EMPTY ('') and the order page still builds the full summary and
    // opens WhatsApp's share sheet so you can pick any chat yourself.
    // Fill it in, e.g. '201012345678', and every order goes straight to you.
    whatsappNumber: '201019331476',
    email: 'hello@vayro.studio',
    instagram: 'https://instagram.com/'
  },

  currency: { code: 'EGP', suffix_en: 'EGP', suffix_ar: 'ج.م' },

  // Free delivery threshold, in EGP. Shown in the cart and on the product page.
  freeShippingOver: 3000,
  shippingFlat: 75,

  categories: [
    { id: 'tees',      name_en: 'Tees & Shirts', name_ar: 'تيشيرتات وقمصان' },
    { id: 'hoodies',   name_en: 'Hoodies',       name_ar: 'هوديز' },
    { id: 'outerwear', name_en: 'Outerwear',     name_ar: 'جاكيتات ومعاطف' }
  ],

  products: [
    {
      slug: 'atlas-heavy-tee',
      category: 'tees',
      name_en: 'Atlas Heavy Tee',
      name_ar: 'تيشيرت أطلس الثقيل',
      price: 1290,
      compareAt: null,
      image: 'tee-black.webp',
      imageAlt_en: 'Washed black heavyweight cotton t-shirt, laid flat',
      imageAlt_ar: 'تيشيرت قطني ثقيل أسود مغسول، مفرود',
      short_en: '240 gsm cotton, garment-dyed, cut wide through the body.',
      short_ar: 'قطن ٢٤٠ جرام، مصبوغ بعد الحياكة، بقصة واسعة.',
      desc_en: 'The tee we kept rebuilding until it fell right. Heavy enough to hold its shape, washed so it never looks new in the wrong way. Wide in the body, short in the sleeve, soft from the first wear.',
      desc_ar: 'التيشيرت اللي فضلنا نعيد فيه لحد ما طلع صح. تقيل بدرجة تخليه محافظ على شكله، ومغسول فمبيبانش جديد بشكل غلط. واسع في الجسم، قصير في الكم، وطري من أول لبسة.',
      fit_en: 'Relaxed fit — true to size. Size down for a closer cut.',
      fit_ar: 'قصة واسعة — مقاسه مظبوط. خد مقاس أصغر لو عايز قصة أقرب للجسم.',
      details_en: ['240 gsm combed cotton', 'Garment-dyed, pre-shrunk', 'Ribbed collar, twin-needle hems', 'Woven label at the hem'],
      details_ar: ['قطن مُمشَّط ٢٤٠ جرام', 'مصبوغ بعد الحياكة، لا ينكمش', 'رقبة مضلعة وحواف مخيطة مزدوجة', 'تيكيت منسوج عند الحافة'],
      fabric_en: '100% cotton. Machine wash cold, inside out. Dry flat in shade. Warm iron on the reverse.',
      fabric_ar: '١٠٠٪ قطن. غسيل بالماكينة على ماء بارد، مقلوب. ينشف مفرود في الظل. مكواة دافئة على الظهر.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: ['XL'],
      featured: true,
      isNew: false
    },
    {
      slug: 'mira-boxy-tee',
      category: 'tees',
      name_en: 'Mira Boxy Tee',
      name_ar: 'تيشيرت ميرا البوكس',
      price: 1190,
      compareAt: null,
      image: 'tee-bone.webp',
      imageAlt_en: 'Bone white boxy cotton t-shirt, laid flat',
      imageAlt_ar: 'تيشيرت قطني أبيض عاجي بقصة بوكس، مفرود',
      short_en: 'A clean bone white, square shoulders, no fuss.',
      short_ar: 'أبيض عاجي نضيف، أكتاف مربعة، بدون تفاصيل زيادة.',
      desc_en: 'Cut square and finished plain. The collar sits high, the body falls straight, and the colour is the point: a warm off-white that reads quiet next to denim, wool and everything else.',
      desc_ar: 'مقصوص مربع وبسيط. الرقبة عالية، الجسم نازل مستقيم، واللون هو الحكاية: أبيض دافي هادي جنب الجينز والصوف وأي حاجة تانية.',
      fit_en: 'Boxy fit — roomy through the chest and waist.',
      fit_ar: 'قصة بوكس — واسعة في الصدر والوسط.',
      details_en: ['220 gsm cotton jersey', 'Square set-in sleeve', 'Bone white, undyed trim', 'Made in Cairo'],
      details_ar: ['جيرسي قطن ٢٢٠ جرام', 'كم مربع مثبت', 'أبيض عاجي بحواف غير مصبوغة', 'مصنوع في القاهرة'],
      fabric_en: '100% cotton. Machine wash cold with like colours. Do not bleach.',
      fabric_ar: '١٠٠٪ قطن. غسيل بارد مع ألوان مشابهة. بدون كلور.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: [],
      featured: true,
      isNew: true
    },
    {
      slug: 'nile-long-sleeve',
      category: 'tees',
      name_en: 'Nile Long Sleeve',
      name_ar: 'تيشيرت النيل كم طويل',
      price: 1450,
      compareAt: null,
      image: 'ls-olive.webp',
      imageAlt_en: 'Faded olive long sleeve cotton t-shirt, laid flat',
      imageAlt_ar: 'تيشيرت قطني كم طويل زيتي باهت، مفرود',
      short_en: 'Faded olive, ribbed cuffs, a sleeve you can push up.',
      short_ar: 'زيتي باهت، أساور مضلعة، كم تقدر ترفعه لفوق.',
      desc_en: 'A layering piece for the months that cannot decide. Dyed in small batches so the olive fades unevenly and gets better with every wash.',
      desc_ar: 'قطعة تلبسها تحت أي حاجة في الشهور اللي مبتقررش. مصبوغ على دفعات صغيرة فبيبهت بشكل متفاوت وبيبقى أحلى مع كل غسلة.',
      fit_en: 'Regular fit with a straight sleeve.',
      fit_ar: 'قصة عادية بكم مستقيم.',
      details_en: ['200 gsm cotton jersey', 'Small-batch garment dye', 'Ribbed cuffs', 'Slightly extended body'],
      details_ar: ['جيرسي قطن ٢٠٠ جرام', 'صبغة على دفعات صغيرة', 'أساور مضلعة', 'الجسم أطول شوية'],
      fabric_en: '100% cotton. Wash cold, dry flat. The colour is meant to fade.',
      fabric_ar: '١٠٠٪ قطن. غسيل بارد، ينشف مفرود. اللون مقصود يبهت.',
      sizes: ['S', 'M', 'L'],
      soldOut: [],
      featured: false,
      isNew: false
    },
    {
      slug: 'luxor-linen-shirt',
      category: 'tees',
      name_en: 'Luxor Linen Shirt',
      name_ar: 'قميص الأقصر الكتان',
      price: 1950,
      compareAt: null,
      image: 'shirt-linen.webp',
      imageAlt_en: 'Off-white washed linen camp collar shirt, folded',
      imageAlt_ar: 'قميص كتان مغسول أبيض عاجي بياقة كامب، مطوي',
      short_en: 'Washed linen, camp collar, made for a hot evening.',
      short_ar: 'كتان مغسول، ياقة كامب، معمول لسهرة حر.',
      desc_en: 'Loose linen that has already been washed soft. The collar sits open without fuss, the buttons are corozo, and it looks better creased than pressed.',
      desc_ar: 'كتان واسع اتغسل وطلع طري. الياقة مفتوحة من غير تكلف، الأزرار كوروزو، وبيبقى أحلى مكرمش من مكوي.',
      fit_en: 'Relaxed fit, straight hem. Wear it out.',
      fit_ar: 'قصة واسعة، حافة مستقيمة. تلبسه من برة.',
      details_en: ['100% washed European linen', 'Camp collar, corozo buttons', 'Straight hem with side vents', 'Sold with a spare button'],
      details_ar: ['١٠٠٪ كتان أوروبي مغسول', 'ياقة كامب وأزرار كوروزو', 'حافة مستقيمة بفتحات جانبية', 'معاه زرار احتياطي'],
      fabric_en: 'Linen softens with wear. Machine wash cold, line dry, iron on the reverse if you must.',
      fabric_ar: 'الكتان بيلين مع الاستعمال. غسيل بارد، ينشف على الحبل، ومكواة على الظهر لو لازم.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: ['S'],
      featured: false,
      isNew: true
    },
    {
      slug: 'core-hoodie',
      category: 'hoodies',
      name_en: 'Core Hoodie',
      name_ar: 'هودي كور',
      price: 2650,
      compareAt: null,
      image: 'hoodie-stone.webp',
      imageAlt_en: 'Stone grey heavyweight cotton hoodie, laid flat',
      imageAlt_ar: 'هودي قطني تقيل رمادي حجري، مفرود',
      short_en: 'Brushed fleece, double hood, the one you will live in.',
      short_ar: 'فليس مبّرأ، كاب مزدوج، اللي هتعيش فيه.',
      desc_en: 'Heavy brushed fleece with a doubled hood so it stands up instead of flopping back. Ribbing holds at the cuffs and hem, and the pockets are deep enough to actually use.',
      desc_ar: 'فليس تقيل مبّرأ بكاب مزدوج فبيقف مظبوط بدل ما ينزل ورا. الأساور والحافة مضلعة بتثبت، والجيوب عميقة بجد.',
      fit_en: 'Relaxed fit — true to size.',
      fit_ar: 'قصة واسعة — مقاسه مظبوط.',
      details_en: ['420 gsm brushed fleece', 'Double-layer hood, flat drawcord', 'Kangaroo pocket, ribbed cuffs', 'Stone grey, garment-washed'],
      details_ar: ['فليس مبّرأ ٤٢٠ جرام', 'كاب بطبقتين وحبل مسطح', 'جيب كنغر وأساور مضلعة', 'رمادي حجري مغسول'],
      fabric_en: '80% cotton, 20% recycled polyester. Wash cold, dry flat to keep the fleece.',
      fabric_ar: '٨٠٪ قطن و٢٠٪ بوليستر معاد تدويره. غسيل بارد، ينشف مفرود للحفاظ على الفليس.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: [],
      featured: true,
      isNew: false
    },
    {
      slug: 'dune-hoodie',
      category: 'hoodies',
      name_en: 'Dune Hoodie',
      name_ar: 'هودي ديون',
      price: 2850,
      compareAt: null,
      image: 'hoodie-sand.webp',
      imageAlt_en: 'Sand beige oversized cotton hoodie, laid flat',
      imageAlt_ar: 'هودي قطني بيج رملي واسع، مفرود',
      short_en: 'Sand beige, dropped shoulder, oversized on purpose.',
      short_ar: 'بيج رملي، كتف منزّل، واسع بالقصد.',
      desc_en: 'Dropped shoulders and a wider body than the Core. The sand colour is warm enough to wear with black and quiet enough to wear with everything else.',
      desc_ar: 'أكتاف منزّلة وجسم أوسع من الكور. اللون الرملي دافي بدرجة تخليه يمشي مع الأسود، وهادي بدرجة تخليه يمشي مع أي حاجة.',
      fit_en: 'Oversized — size down if you want it closer.',
      fit_ar: 'قصة أوفرسايز — خد مقاس أصغر لو عايزه أقرب.',
      details_en: ['400 gsm loopback cotton', 'Dropped shoulder seam', 'Sand beige, piece-dyed', 'Deep kangaroo pocket'],
      details_ar: ['قطن لوباك ٤٠٠ جرام', 'خط كتف منزّل', 'بيج رملي مصبوغ كقطعة كاملة', 'جيب كنغر عميق'],
      fabric_en: '100% cotton. Wash cold, inside out.',
      fabric_ar: '١٠٠٪ قطن. غسيل بارد ومقلوب.',
      sizes: ['M', 'L', 'XL'],
      soldOut: ['XL'],
      featured: false,
      isNew: true
    },
    {
      slug: 'midnight-zip-hoodie',
      category: 'hoodies',
      name_en: 'Midnight Zip Hoodie',
      name_ar: 'هودي ميدنايت بسحّاب',
      price: 2950,
      compareAt: null,
      image: 'hoodie-zip.webp',
      imageAlt_en: 'Ink black zip-through cotton hoodie, laid flat',
      imageAlt_ar: 'هودي قطني أسود بسحّاب، مفرود',
      short_en: 'Full zip, matte hardware, a jacket that thinks it is a hoodie.',
      short_ar: 'سحّاب كامل، معدن مطفي، جاكيت بيفتكر نفسه هودي.',
      desc_en: 'Ink black, matte zip, and a hood that holds its shape. Worn open it reads like a light jacket; zipped up it is the warmest thing you own that still looks tidy.',
      desc_ar: 'أسود حبر، سحّاب مطفي، وكاب بيحافظ على شكله. مفتوح بيبان جاكيت خفيف، ومقفول بيبقى أدفى حاجة عندك ولسه شكله مرتب.',
      fit_en: 'Regular fit, straight through the body.',
      fit_ar: 'قصة عادية مستقيمة في الجسم.',
      details_en: ['430 gsm brushed fleece', 'Matte black metal zip', 'Two side pockets', 'Ribbed cuffs and hem'],
      details_ar: ['فليس مبّرأ ٤٣٠ جرام', 'سحّاب معدني أسود مطفي', 'جيبين جانبيين', 'أساور وحافة مضلعة'],
      fabric_en: '80% cotton, 20% recycled polyester. Wash cold, zip closed.',
      fabric_ar: '٨٠٪ قطن و٢٠٪ بوليستر معاد تدويره. غسيل بارد والسحّاب مقفول.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: [],
      featured: false,
      isNew: false
    },
    {
      slug: 'cairo-trench',
      category: 'outerwear',
      name_en: 'Cairo Trench',
      name_ar: 'ترنش القاهرة',
      price: 5900,
      compareAt: null,
      image: 'trench-camel.webp',
      imageAlt_en: 'Camel wool trench coat, folded',
      imageAlt_ar: 'ترنش صوف بلون الجمل، مطوي',
      short_en: 'Camel wool, clean lines, no epaulettes, no noise.',
      short_ar: 'صوف بلون الجمل، خطوط نضيفة، بدون كتاف ولا دوشة.',
      desc_en: 'A trench stripped of the costume. Camel wool, a straight fall, horn buttons, and a belt you can take off. Cut long enough to cover a jacket underneath.',
      desc_ar: 'ترنش من غير أي بهرجة. صوف بلون الجمل، نزلة مستقيمة، أزرار قرن، وحزام تقدر تشيله. مقصوص طويل بدرجة تغطي جاكيت تحته.',
      fit_en: 'Straight fit — sized to layer over a hoodie.',
      fit_ar: 'قصة مستقيمة — معمول يتلبس فوق هودي.',
      details_en: ['80% wool, 20% polyamide', 'Horn buttons, removable belt', 'Two welt pockets, one inside', 'Made in Egypt'],
      details_ar: ['٨٠٪ صوف و٢٠٪ بولي أميد', 'أزرار قرن وحزام قابل للفك', 'جيبين خارجيين وجيب داخلي', 'مصنوع في مصر'],
      fabric_en: 'Dry clean only. Brush after wear, hang on a wide shoulder.',
      fabric_ar: 'تنظيف جاف فقط. ينفض بعد اللبس ويتعلق على علاقة عريضة.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: [],
      featured: false,
      isNew: false
    },
    {
      slug: 'atelier-wool-coat',
      category: 'outerwear',
      name_en: 'Atelier Wool Coat',
      name_ar: 'معطف الأتيليه الصوف',
      price: 6400,
      compareAt: 7200,
      image: 'coat-charcoal.webp',
      imageAlt_en: 'Charcoal double-faced wool coat hanging on a rail',
      imageAlt_ar: 'معطف صوف فحمي بوجهين معلق على حامل',
      short_en: 'Double-faced charcoal wool. The piece the whole brand is built around.',
      short_ar: 'صوف فحمي بوجهين. القطعة اللي البراند كله اتبنى حواليها.',
      desc_en: 'Double-faced wool, so there is no lining and no bulk: two woven faces bonded together and finished by hand at every edge. It falls straight, closes with a single button, and will outlast the trend it was bought in.',
      desc_ar: 'صوف بوجهين، يعني مفيش بطانة ومفيش تقل: وشين منسوجين متلحمين ومتشطبين بالإيد على كل حافة. بينزل مستقيم، بيتقفل بزرار واحد، وهيعيش أطول من الترند اللي اتشرى عشانه.',
      fit_en: 'Straight, slightly long fit. Sized to layer.',
      fit_ar: 'قصة مستقيمة وطويلة شوية. معمول يتلبس فوق حاجة.',
      details_en: ['100% double-faced wool', 'Unlined, hand-finished edges', 'Single-button front', 'Two deep side pockets'],
      details_ar: ['١٠٠٪ صوف بوجهين', 'بدون بطانة وحواف متشطبة بالإيد', 'زرار واحد في الأمام', 'جيبين جانبيين عميقين'],
      fabric_en: 'Dry clean only. Let it rest a day between wears.',
      fabric_ar: 'تنظيف جاف فقط. سيبه يرتاح يوم بين اللبسات.',
      sizes: ['S', 'M', 'L'],
      soldOut: [],
      featured: true,
      isNew: false
    },
    {
      slug: 'field-overshirt',
      category: 'outerwear',
      name_en: 'Field Overshirt',
      name_ar: 'أوفرشيرت فيلد',
      price: 3450,
      compareAt: null,
      image: 'overshirt-tobacco.webp',
      imageAlt_en: 'Tobacco brown cotton twill overshirt, folded',
      imageAlt_ar: 'أوفرشيرت تويل قطني بني تبغي، مطوي',
      short_en: 'Heavy twill, four pockets, the jacket for a long day.',
      short_ar: 'تويل تقيل، أربع جيوب، الجاكيت ليوم طويل.',
      desc_en: 'Built like workwear, cut like something you would wear out. Tobacco twill that softens fast, four pockets that stay flat when empty, and a collar that stands up in wind.',
      desc_ar: 'مبني زي ملابس الشغل، ومقصوص زي حاجة تلبسها وانت خارج. تويل تبغي بيلين بسرعة، أربع جيوب بتفضل مفرودة وهي فاضية، وياقة بتقف في الهوا.',
      fit_en: 'Regular fit — room for a tee underneath.',
      fit_ar: 'قصة عادية — فيها مكان لتيشيرت تحتها.',
      details_en: ['10 oz cotton twill', 'Four patch pockets', 'Corozo buttons', 'Straight hem, side vents'],
      details_ar: ['تويل قطن ١٠ أونصة', 'أربع جيوب خارجية', 'أزرار كوروزو', 'حافة مستقيمة وفتحات جانبية'],
      fabric_en: '100% cotton. Wash cold, hang dry.',
      fabric_ar: '١٠٠٪ قطن. غسيل بارد وينشف معلق.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: ['M'],
      featured: false,
      isNew: false
    },
    {
      slug: 'studio-bomber',
      category: 'outerwear',
      name_en: 'Studio Bomber',
      name_ar: 'بومبر ستوديو',
      price: 4200,
      compareAt: null,
      image: 'bomber-black.webp',
      imageAlt_en: 'Off-black cotton bomber jacket, folded',
      imageAlt_ar: 'جاكيت بومبر قطني أسود مطفي، مطوي',
      short_en: 'Matte off-black, ribbed trims, cropped just enough.',
      short_ar: 'أسود مطفي، حواف مضلعة، مقصوص قصير بالظبط.',
      desc_en: 'A bomber with the shine taken out. Matte cotton, ribbed trims, and a body cropped to sit at the waist without riding up.',
      desc_ar: 'بومبر من غير اللمعة. قطن مطفي، حواف مضلعة، وجسم مقصوص على الوسط من غير ما يطلع لفوق.',
      fit_en: 'Regular fit, cropped body.',
      fit_ar: 'قصة عادية، جسم قصير.',
      details_en: ['Matte cotton shell', 'Ribbed collar, cuffs and hem', 'Two-way zip', 'Fully lined in cotton'],
      details_ar: ['خارجي قطن مطفي', 'ياقة وأساور وحافة مضلعة', 'سحّاب باتجاهين', 'مبطن بالكامل بالقطن'],
      fabric_en: '100% cotton shell. Wash cold, hang dry.',
      fabric_ar: 'خارجي ١٠٠٪ قطن. غسيل بارد وينشف معلق.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOut: [],
      featured: false,
      isNew: true
    }
  ]
};
