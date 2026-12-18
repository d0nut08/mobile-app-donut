/* ==========================================================================
   Mock Data — ชุมชนของเรา (Modern Minimal + Natural & Organic + Local Craft)
   ========================================================================== */
window.AppData = (function () {
  const I18N = {
    th: {
      brandName: 'ชุมชนของเรา',
      brandTagline: 'ของดีชุมชน ส่งตรงจากท้องถิ่น',
      demoBanner: 'โหมดตัวอย่าง (Demo) • ข้อมูลจำลอง',
      navHome: 'หน้าแรก',
      navSearch: 'ค้นหา',
      navFav: 'โปรด',
      navProducers: 'ผู้ผลิต',
      searchPlaceholder: 'ค้นหาสินค้า เช่น ผ้าทอ น้ำพริก กระเป๋า...',
      categoriesTitle: 'หมวดหมู่สินค้า',
      viewAllCats: 'ดูทั้งหมด',
      bestSellersTitle: 'สินค้าขายดีประจำชุมชน',
      featuredProducers: 'กลุ่มผู้ผลิตแนะนำ',
      foundCount: 'พบ {n} รายการ',
      loadMore: 'โหลดเพิ่มเติม',
      inStock: 'มีของ',
      preorder: 'พรีออเดอร์',
      outOfStock: 'หมดชั่วคราว',
      pending: 'รอตรวจสอบ',
      rejected: 'ไม่ผ่าน',
      hidden: 'ซ่อนอยู่',
      draft: 'ฉบับร่าง',
      verifiedProducer: 'ผู้ผลิตผ่านการตรวจสอบแล้ว',
      verifiedAdmin: 'ผู้ดูแลตรวจสอบแล้ว',
      demoNoDbNotice: 'หมายเหตุโหมดตัวอย่าง (Demo): ข้อมูลนี้เป็นตัวอย่างการจำลองการทำงานบนหน้าเว็บเท่านั้น ยังไม่มีการเชื่อมต่อฐานข้อมูลจริง'
    },
    en: {
      brandName: 'Our Community',
      brandTagline: 'Local Craft, Direct from Villages',
      demoBanner: 'Demo Mode • Mock Data Only',
      navHome: 'Home',
      navSearch: 'Search',
      navFav: 'Saved',
      navProducers: 'Producers',
      searchPlaceholder: 'Search products e.g. woven cloth, chili paste...',
      categoriesTitle: 'Categories',
      viewAllCats: 'View All',
      bestSellersTitle: 'Community Best Sellers',
      featuredProducers: 'Featured Community Producers',
      foundCount: 'Found {n} items',
      loadMore: 'Load More',
      inStock: 'In Stock',
      preorder: 'Pre-order',
      outOfStock: 'Out of Stock',
      pending: 'Pending Review',
      rejected: 'Rejected',
      hidden: 'Hidden',
      draft: 'Draft',
      verifiedProducer: 'Verified Community Producer',
      verifiedAdmin: 'Verified by Admin',
      demoNoDbNotice: 'Demo Mode Notice: Frontend prototype simulation only; no live backend database is connected.'
    }
  };

  // 4 หมวดหมู่หลักตามข้อกำหนดออกแบบ
  const CATEGORIES = [
    { id: 'food', icon: 'food', nameTh: 'อาหารแปรรูป', nameEn: 'Processed Food', visible: true },
    { id: 'agri', icon: 'agri', nameTh: 'ผลผลิตเกษตร', nameEn: 'Agriculture', visible: true },
    { id: 'craft', icon: 'craft', nameTh: 'งานหัตถกรรม', nameEn: 'Handicrafts', visible: true },
    { id: 'fabric', icon: 'fabric', nameTh: 'ผ้าทอ', nameEn: 'Woven Textiles', visible: true }
  ];

  const STANDARDS = [
    { id: 'อย.', nameTh: 'อย.', nameEn: 'Thai FDA', visible: true },
    { id: 'มผช.', nameTh: 'มผช.', nameEn: 'CPS Standard', visible: true },
    { id: 'OTOP', nameTh: 'OTOP', nameEn: 'OTOP', visible: true }
  ];

  const DISTRICTS = ['อ.เมือง', 'อ.แม่ริม', 'อ.สันกำแพง', 'อ.หางดง'];

  const PRODUCERS = [
    {
      id: 'pr1',
      nameTh: 'กลุ่มแม่บ้านทอผ้าลายขิดบ้านดอน',
      nameEn: 'Ban Don Khit Weaving Group',
      district: 'อ.สันกำแพง',
      addressDetail: '142 หมู่ 4 ต.ออนใต้ อ.สันกำแพง',
      storyTh: 'สืบสานภูมิปัญญาการทอผ้าฝ้ายย้อมสีธรรมชาติมากว่า 30 ปี โดยแม่บ้านในชุมชน 28 ครัวเรือน ใช้เส้นใยฝ้ายเข็นมือและสีจากเปลือกไม้ท้องถิ่น',
      storyEn: 'Preserving natural-dyed handwoven cotton traditions for over 30 years across 28 local households.',
      phone: '081-234-5678',
      lineId: '@bandoncloth',
      email: 'bandon@example.com',
      showPhone: true,
      showLine: true,
      showExactAddress: false,
      verified: true,
      logo: 'assets/images/producer-logo.svg',
      cover: 'assets/images/prod-fabric.jpg',
      lat: 18.745,
      lng: 99.124
    },
    {
      id: 'pr2',
      nameTh: 'วิสาหกิจชุมชนครัวบ้านสวน',
      nameEn: 'Baan Suan Community Kitchen',
      district: 'อ.แม่ริม',
      addressDetail: '88 หมู่ 2 ต.ริมใต้ อ.แม่ริม',
      storyTh: 'แปรรูปพริกแกง น้ำพริกสมุนไพร และผลไม้อบแห้งจากผลผลิตเกษตรอินทรีย์ของสมาชิกในตำบล ไม่ใส่วัตถุกันเสีย',
      storyEn: 'Artisanal chili pastes and dried fruits made from local organic harvests with zero preservatives.',
      phone: '089-876-5432',
      lineId: '@baansuankitchen',
      email: 'baansuan@example.com',
      showPhone: true,
      showLine: true,
      showExactAddress: true,
      verified: true,
      logo: 'assets/images/producer-logo.svg',
      cover: 'assets/images/prod-mango.jpg',
      lat: 18.913,
      lng: 98.944
    },
    {
      id: 'pr3',
      nameTh: 'กลุ่มจักสานไม้ไผ่หางดง',
      nameEn: 'Hang Dong Bamboo Craft Group',
      district: 'อ.หางดง',
      addressDetail: '55 หมู่ 7 ต.น้ำแพร่ อ.หางดง',
      storyTh: 'งานจักสานไม้ไผ่รมควันกันมอด ออกแบบร่วมสมัยสำหรับใช้งานในบ้านและเป็นของฝากองค์กร',
      storyEn: 'Smoke-cured bamboo basketry designed for modern living and corporate gifts.',
      phone: '082-555-1919',
      lineId: '@hangdongbamboo',
      email: 'bamboo@example.com',
      showPhone: true,
      showLine: true,
      showExactAddress: false,
      verified: true,
      logo: 'assets/images/producer-logo.svg',
      cover: 'assets/images/prod-basket.jpg',
      lat: 18.685,
      lng: 98.918
    },
    {
      id: 'pr4',
      nameTh: 'กลุ่มเกษตรอินทรีย์ทุ่งหลวง',
      nameEn: 'Thung Luang Organic Farmers',
      district: 'อ.เมือง',
      addressDetail: '19 หมู่ 1 ต.แม่เหียะ อ.เมือง',
      storyTh: 'ข้าวกล้องหอมมะลิอินทรีย์ ชาสมุนไพร และน้ำมันไพลสกัดเย็นจากเกษตรกรรุ่นใหม่ในพื้นที่',
      storyEn: 'Organic jasmine brown rice, herbal teas, and cold-infused plai oil from local young farmers.',
      phone: '086-444-7788',
      lineId: '@thungluangfarm',
      email: 'thungluang@example.com',
      showPhone: true,
      showLine: true,
      showExactAddress: false,
      verified: true,
      logo: 'assets/images/producer-logo.svg',
      cover: 'assets/images/prod-agri.jpg',
      lat: 18.758,
      lng: 98.938
    }
  ];

  const PRODUCTS = [
    {
      id: 'p1',
      producerId: 'pr1',
      nameTh: 'ผ้าทอมือลายขิดย้อมครามธรรมชาติ',
      nameEn: 'Natural Indigo Handwoven Khit Cloth',
      category: 'fabric',
      price: 350,
      originalPrice: 420,
      isBestSeller: true,
      sizeWeight: 'กว้าง 80 × ยาว 180 ซม.',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['มผช.', 'OTOP'],
      images: [
        { src: 'assets/images/prod-fabric.jpg', alt: 'ผ้าทอมือลายขิดย้อมครามธรรมชาติ มุมเต็มผืน' },
        { src: 'assets/images/prod-scarf.jpg', alt: 'รายละเอียดเนื้อผ้าฝ้ายทอมือสีธรรมชาติ' },
        { src: 'assets/images/banner-community.jpg', alt: 'งานหัตถกรรมและผ้าทอชุมชน' }
      ],
      storyTh: 'ทอด้วยกี่พื้นเมืองทีละเส้น ใช้ครามหมักธรรมชาติและเปลือกประดู่ ให้สัมผัสนุ่มระบายอากาศดี สืบสานลวดลายขิดดั้งเดิมจากรุ่นสู่รุ่นของแม่บ้านชุมชนบ้านดอน',
      storyEn: 'Handwoven on traditional looms using natural indigo dye. Soft, breathable, ideal as a shawl or gift.',
      ingredientsTh: 'ฝ้ายเข็นมือ 100%, สีย้อมครามธรรมชาติ',
      storageTh: 'ซักมือด้วยน้ำยาอ่อน ๆ ตากในที่ร่ม หลีกเลี่ยงแสงแดดจัด',
      views: 210,
      contacts: 18,
      createdAt: '2026-11-28'
    },
    {
      id: 'p2',
      producerId: 'pr2',
      nameTh: 'น้ำพริกแกงเผ็ดสูตรโบราณ (กระปุกแก้ว)',
      nameEn: 'Traditional Red Curry Paste (Glass Jar)',
      category: 'food',
      price: 120,
      originalPrice: 145,
      isBestSeller: true,
      sizeWeight: '250 กรัม',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['อย.', 'OTOP'],
      images: [
        { src: 'assets/images/prod-food.svg', alt: 'น้ำพริกแกงเผ็ดสูตรโบราณ บรรจุกระปุกแก้ว 250 กรัม' },
        { src: 'assets/images/banner-community.jpg', alt: 'วัตถุดิบสมุนไพรสดจากชุมชน' }
      ],
      storyTh: 'โขลกด้วยครกหินสดใหม่จากพริกแห้ง ตะไคร้ ข่า และผิวมะกรูดอินทรีย์จากสวนในตำบล ไม่ใส่ผงชูรสและวัตถุกันเสีย คงความหอมเข้มข้นแบบรสมือแม่',
      storyEn: 'Freshly pounded organic herbs and dried chilies with no MSG or preservatives.',
      ingredientsTh: 'พริกแห้ง, กระเทียม, หอมแดง, ตะไคร้, ข่า, ผิวมะกรูด, กะปิเคยแท้',
      storageTh: 'แช่ตู้เย็นเก็บได้นาน 3 เดือน หลังเปิดควรใช้ช้อนสะอาดตัก',
      views: 165,
      contacts: 14,
      createdAt: '2026-11-30'
    },
    {
      id: 'p3',
      producerId: 'pr3',
      nameTh: 'กระเป๋าถือจักสานไม้ไผ่บุผ้าฝ้าย',
      nameEn: 'Bamboo Woven Handbag with Cotton Lining',
      category: 'craft',
      price: 490,
      originalPrice: 560,
      isBestSeller: true,
      sizeWeight: '28 × 22 × 12 ซม.',
      status: 'preorder',
      preorderDays: 'ผลิตตามสั่ง 5–7 วัน',
      approvalStatus: 'approved',
      standards: ['มผช.', 'OTOP'],
      images: [
        { src: 'assets/images/prod-basket.jpg', alt: 'กระเป๋าถือจักสานไม้ไผ่บุผ้าฝ้าย' },
        { src: 'assets/images/prod-fabric.jpg', alt: 'ผ้าฝ้ายทอมือสำหรับบุซับในกระเป๋า' }
      ],
      storyTh: 'สานละเอียดด้วยตอกไผ่สีสุกรมควันภูมิปัญญาพื้นบ้าน ป้องกันมอดและเชื้อรา บุด้านในด้วยผ้าฝ้ายทอมือพร้อมซิป ออกแบบให้ใช้งานได้จริงในชีวิตประจำวัน',
      storyEn: 'Finely woven smoked bamboo lined with handwoven cotton and zipper closure.',
      ingredientsTh: 'ไม้ไผ่สีสุกรมควัน, ผ้าฝ้ายทอมือ, หูหิ้วถักเชือกฝ้าย',
      storageTh: 'เก็บในที่แห้ง อากาศถ่ายเท ใช้ผ้าแห้งเช็ดทำความสะอาด',
      views: 152,
      contacts: 12,
      createdAt: '2026-11-26'
    },
    {
      id: 'p4',
      producerId: 'pr4',
      nameTh: 'ข้าวกล้องหอมมะลิอินทรีย์แพ็คสุญญากาศ',
      nameEn: 'Organic Jasmine Brown Rice (Vacuum Pack)',
      category: 'agri',
      price: 95,
      originalPrice: 115,
      isBestSeller: true,
      sizeWeight: '1 กิโลกรัม',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['อย.', 'OTOP'],
      images: [
        { src: 'assets/images/prod-agri.jpg', alt: 'ข้าวกล้องหอมมะลิอินทรีย์แพ็คสุญญากาศ 1 กิโลกรัม' },
        { src: 'assets/images/banner-community.jpg', alt: 'ผลผลิตเกษตรอินทรีย์กลุ่มทุ่งหลวง' }
      ],
      storyTh: 'ปลูกแบบเกษตรอินทรีย์ไร้สารเคมี สีใหม่ทุกสัปดาห์ด้วยโรงสีชุมชน คงคุณค่าวิตามินบีและจมูกข้าวครบถ้วน หุงนุ่มหอมกรุ่น',
      storyEn: 'Chemical-free organic rice freshly milled weekly to retain natural nutrients.',
      ingredientsTh: 'ข้าวกล้องหอมมะลิอินทรีย์ 100%',
      storageTh: 'เก็บในที่แห้งและพ้นแสงแดด หลังเปิดถุงควรปิดให้สนิท',
      views: 138,
      contacts: 9,
      createdAt: '2026-11-25'
    },
    {
      id: 'p5',
      producerId: 'pr2',
      nameTh: 'มะม่วงอบแห้งสูตรหวานน้อย',
      nameEn: 'Low-Sugar Dehydrated Mango',
      category: 'food',
      price: 85,
      originalPrice: 100,
      isBestSeller: false,
      sizeWeight: '150 กรัม',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['อย.', 'มผช.'],
      images: [
        { src: 'assets/images/prod-mango.jpg', alt: 'มะม่วงอบแห้งสูตรหวานน้อย 150 กรัม' }
      ],
      storyTh: 'คัดมะม่วงน้ำดอกไม้สุกจากสวนในอำเภอแม่ริม อบด้วยลมร้อนอุณหภูมิต่ำ หอมหวานธรรมชาติ เนื้อนุ่มหนึบไม่แข็งกระด้าง',
      storyEn: 'Made from ripe Nam Dok Mai mangoes, slowly dehydrated with minimal added sugar.',
      ingredientsTh: 'เนื้อมะม่วงน้ำดอกไม้ 95%, น้ำตาลทรายอ้อย 5%',
      storageTh: 'เก็บในที่เย็นและแห้ง ปิดซิปล็อกให้สนิทหลังเปิดทาน',
      views: 140,
      contacts: 11,
      createdAt: '2026-11-20'
    },
    {
      id: 'p6',
      producerId: 'pr4',
      nameTh: 'น้ำมันเหลืองสมุนไพรไพลสด',
      nameEn: 'Herbal Phlai Balm Oil',
      category: 'agri',
      price: 110,
      originalPrice: 130,
      isBestSeller: false,
      sizeWeight: '50 มิลลิลิตร',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['อย.', 'OTOP'],
      images: [
        { src: 'assets/images/prod-herb.svg', alt: 'น้ำมันเหลืองสมุนไพรไพลสด ขวด 50 มล.' }
      ],
      storyTh: 'เคี่ยวสกัดจากหัวไพลสด ขมิ้นชัน และเกล็ดสะระแหน่ตามตำรับหมอพื้นบ้าน ช่วยบรรเทาอาการปวดเมื่อยกล้ามเนื้อและวิงเวียน',
      storyEn: 'Infused with fresh Phlai root, turmeric, and menthol for muscle relief.',
      ingredientsTh: 'ไพลสด, ขมิ้นชัน, พิมเสน, การบูร, เกล็ดสะระแหน่',
      storageTh: 'ปิดฝาให้สนิท เก็บให้พ้นความร้อนและแสงแดด',
      views: 86,
      contacts: 6,
      createdAt: '2026-11-29'
    },
    {
      id: 'p7',
      producerId: 'pr1',
      nameTh: 'ผ้าพันคอฝ้ายทอมือสีเปลือกมังคุด',
      nameEn: 'Handwoven Cotton Scarf (Mangosteen Dye)',
      category: 'fabric',
      price: 260,
      originalPrice: 310,
      isBestSeller: false,
      sizeWeight: '40 × 170 ซม.',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'approved',
      standards: ['OTOP'],
      images: [
        { src: 'assets/images/prod-scarf.jpg', alt: 'ผ้าพันคอฝ้ายทอมือสีเปลือกมังคุด' },
        { src: 'assets/images/prod-fabric.jpg', alt: 'ลวดลายการทอฝ้ายพื้นเมือง' }
      ],
      storyTh: 'ย้อมสีธรรมชาติจากเปลือกมังคุด ได้โทนสีน้ำตาลอมม่วงอ่อนโยน ปราศจากสารเคมีอันตราย เหมาะเป็นของฝากประจำท้องถิ่น',
      storyEn: 'Naturally dyed with mangosteen peel for a gentle earthy tone.',
      ingredientsTh: 'ผ้าฝ้ายธรรมชาติ 100%',
      storageTh: 'ซักมือเบา ๆ และตากในที่ร่ม',
      views: 74,
      contacts: 5,
      createdAt: '2026-12-01'
    },
    {
      id: 'p8',
      producerId: 'pr1',
      nameTh: 'กระเป๋าผ้าฝ้ายปักมือลายดอกแก้ว',
      nameEn: 'Hand-Embroidered Cotton Tote Bag',
      category: 'fabric',
      price: 220,
      originalPrice: 250,
      isBestSeller: false,
      sizeWeight: '34 × 38 ซม.',
      status: 'in_stock',
      preorderDays: '',
      approvalStatus: 'pending',
      standards: ['OTOP'],
      images: [
        { src: 'assets/images/prod-fabric.jpg', alt: 'กระเป๋าผ้าฝ้ายปักมือลายดอกแก้ว' }
      ],
      storyTh: 'กระเป๋าผ้าฝ้ายทอมือหนาพิเศษ ปักลายดอกแก้วด้วยมือ',
      storyEn: 'Heavyweight handwoven cotton tote with floral hand embroidery.',
      ingredientsTh: 'ผ้าฝ้ายทอมือ, ด้ายปัก',
      storageTh: 'ซักมือและรีดด้วยไฟอ่อน',
      views: 15,
      contacts: 0,
      createdAt: '2026-12-02'
    },
    {
      id: 'p9',
      producerId: 'pr1',
      nameTh: 'ชุดรองแก้วผ้าทอ (แพ็ค 4 ชิ้น)',
      nameEn: 'Woven Coaster Set (4 pcs)',
      category: 'craft',
      price: 150,
      originalPrice: 180,
      isBestSeller: false,
      sizeWeight: '10 × 10 ซม. (4 ชิ้น)',
      status: 'out_of_stock',
      preorderDays: '',
      approvalStatus: 'rejected',
      rejectReason: 'รูปภาพสินค้ายังไม่ชัดเจน กรุณาถ่ายในที่สว่างเห็นลายผ้าชัดเจนขึ้น',
      standards: [],
      images: [
        { src: 'assets/images/prod-scarf.jpg', alt: 'ชุดรองแก้วผ้าทอ 4 ชิ้น' }
      ],
      storyTh: 'ผ้าทอเศษฝ้ายนำมาเย็บเป็นแผ่นรองแก้วลายพื้นเมือง',
      storyEn: 'Upcycled handwoven cotton scraps crafted into coasters.',
      ingredientsTh: 'ผ้าฝ้ายทอมือ',
      storageTh: 'ซักมือได้',
      views: 0,
      contacts: 0,
      createdAt: '2026-11-18'
    }
  ];

  const INQUIRIES = [
    {
      id: 'inq1',
      producerId: 'pr1',
      productId: 'p1',
      productName: 'ผ้าทอมือลายขิดย้อมครามธรรมชาติ',
      buyerName: 'คุณสมชาย ใจดี',
      contact: '089-111-2233',
      qty: 20,
      targetDate: '2026-12-25',
      message: 'สนใจสั่งเป็นของที่ระลึกงานสัมมนาบริษัท ต้องการห่อของขวัญด้วยครับ',
      status: 'unread',
      createdAt: '2026-12-02 10:30'
    },
    {
      id: 'inq2',
      producerId: 'pr1',
      productId: 'p7',
      productName: 'ผ้าพันคอฝ้ายทอมือสีเปลือกมังคุด',
      buyerName: 'คุณมาลี สวยงาม',
      contact: 'LINE: @malee_shop',
      qty: 5,
      targetDate: '2026-12-15',
      message: 'ขอสอบถามราคาส่งสำหรับร้านของฝากค่ะ',
      status: 'replied',
      createdAt: '2026-11-30 14:15'
    }
  ];

  const PENDING_PRODUCERS = [
    {
      id: 'pp1',
      nameTh: 'กลุ่มวิสาหกิจขนมไทยบ้านป่าลาน',
      district: 'อ.สันกำแพง',
      phone: '084-321-9988',
      email: 'palan@example.com',
      docName: 'ทะเบียนวิสาหกิจชุมชน_บ้านป่าลาน.jpg',
      submittedAgo: '2 วันก่อน',
      previewImg: 'assets/images/prod-mango.jpg'
    },
    {
      id: 'pp2',
      nameTh: 'กลุ่มสตรีทอผ้าฝ้ายแม่ริม',
      district: 'อ.แม่ริม',
      phone: '087-654-3321',
      email: 'maerimcotton@example.com',
      docName: 'หนังสือรับรองกลุ่ม_แม่ริม.png',
      submittedAgo: '1 วันก่อน',
      previewImg: 'assets/images/prod-fabric.jpg'
    }
  ];

  const REPORTS = [
    {
      id: 'rep1',
      productId: 'p4',
      productName: 'ข้าวกล้องหอมมะลิอินทรีย์แพ็คสุญญากาศ',
      reason: 'ข้อมูลไม่ตรงความจริง',
      detail: 'ผู้แจ้งระบุว่าขนาดถุงในรูปดูเหมือน 500 กรัม แต่รายละเอียดเขียน 1 กิโลกรัม',
      reportedAt: '2026-12-01',
      status: 'open'
    },
    {
      id: 'rep2',
      productId: 'p6',
      productName: 'น้ำมันเหลืองสมุนไพรไพลสด',
      reason: 'อื่น ๆ',
      detail: 'ขอให้ตรวจสอบเลขจดแจ้ง อย. ให้ชัดเจนในหน้ารายละเอียด',
      reportedAt: '2026-12-02',
      status: 'open'
    }
  ];

  const PRODUCER_STATS = {
    weekly: [
      { label: 'จ.', views: 42 },
      { label: 'อ.', views: 65 },
      { label: 'พ.', views: 88 },
      { label: 'พฤ.', views: 54 },
      { label: 'ศ.', views: 112 },
      { label: 'ส.', views: 96 },
      { label: 'อา.', views: 55 }
    ],
    monthly: [
      { label: 'สัปดาห์ 1', views: 320 },
      { label: 'สัปดาห์ 2', views: 410 },
      { label: 'สัปดาห์ 3', views: 385 },
      { label: 'สัปดาห์ 4', views: 512 }
    ]
  };

  return {
    I18N,
    CATEGORIES,
    STANDARDS,
    DISTRICTS,
    PRODUCERS,
    PRODUCTS,
    INQUIRIES,
    PENDING_PRODUCERS,
    REPORTS,
    PRODUCER_STATS
  };
})();
