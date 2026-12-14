import type { Lang } from './site';

export type ShopCategory = 'window-decal' | 'ready-to-print';

export interface ShopProduct {
  id: string;
  category: ShopCategory;
  filterKey: string;
  image: string;
  gallery: string[];
  badge?: string;
  deliveryTag: string;
  deliveryType: 'freeship' | 'ready-print';
  kicker: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  specs: string[];
  deliverables: string[];
  bestFor: string;
  turnaround: string;
}

export interface MaterialOption {
  num: string;
  name: string;
  subtitle: string;
  image: string;
  highlight: string;
  bestFor: string;
  features: string[];
}

export interface ShopFaq {
  q: string;
  a: string;
}

export interface ShopCopy {
  hubMetaTitle: string;
  hubMetaDesc: string;
  decalMetaTitle: string;
  decalMetaDesc: string;
  printMetaTitle: string;
  printMetaDesc: string;
  navLabel: string;
  navDropdown: {
    allLabel: string;
    decalTitle: string;
    decalBadge: string;
    decalDesc: string;
    printTitle: string;
    printBadge: string;
    printDesc: string;
  };
  breadcrumbs: {
    home: string;
    shop: string;
    decal: string;
    print: string;
  };
  switcher: {
    all: string;
    decal: string;
    print: string;
  };
  actions: {
    orderNow: string;
    viewDetail: string;
    orderModalCta: string;
    viewCollection: string;
    consultAll: string;
    callNow: string;
    closeModal: string;
  };
  modalLabels: {
    deliverables: string;
    bestFor: string;
    turnaround: string;
    specs: string;
    messengerHint: string;
  };
  hubHero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: string[];
  };
  hubCollections: {
    sectionLabel: string;
    sectionTitle: string;
    sectionDesc: string;
    decalCard: {
      badge: string;
      title: string;
      desc: string;
      bullets: string[];
      cta: string;
      image: string;
    };
    printCard: {
      badge: string;
      title: string;
      desc: string;
      bullets: string[];
      cta: string;
      image: string;
    };
  };
  decalHero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustBadges: string[];
  };
  decalFilters: { key: string; label: string }[];
  decalSectionHead: {
    label: string;
    title: string;
    desc: string;
  };
  decalMaterialsHead: {
    label: string;
    title: string;
    desc: string;
  };
  decalMaterials: MaterialOption[];
  decalGuarantees: {
    label: string;
    title: string;
    items: { num: string; title: string; desc: string }[];
  };
  printHero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustBadges: string[];
    noticeTitle: string;
    noticeDesc: string;
  };
  printFilters: { key: string; label: string }[];
  printSectionHead: {
    label: string;
    title: string;
    desc: string;
  };
  printStandards: {
    label: string;
    title: string;
    desc: string;
    items: { num: string; title: string; desc: string }[];
  };
  process: {
    label: string;
    title: string;
    desc: string;
    decalSteps: { num: string; title: string; desc: string }[];
    printSteps: { num: string; title: string; desc: string }[];
  };
  decalFaqs: ShopFaq[];
  printFaqs: ShopFaq[];
  hubFaqs: ShopFaq[];
  faqTitle: string;
  faqLabel: string;
  bottomCta: {
    label: string;
    title: string;
    desc: string;
    primary: string;
    secondary: string;
  };
  products: ShopProduct[];
}

export const DESIGN_PRINT_DATA: Record<Lang, ShopCopy> = {
  vi: {
    hubMetaTitle: 'Design & Print Shop: Window Decal & File Ready-to-Print | Easy',
    hubMetaDesc:
      'Cửa hàng Design & Print chuyên cho tiệm Nail, Spa & Nhà hàng tại Mỹ: In Window Decal cao cấp Freeship toàn Mỹ & Thiết kế Menu, Card, Flyer, Banner, Gift Card giao file Ready-to-Print.',
    decalMetaTitle: 'In Window Decal Tiệm Nail, Spa — Cao Cấp, Freeship Mỹ | Easy',
    decalMetaDesc:
      'Thiết kế & in ấn Window Decal mặt tiền chuẩn Mỹ: Perforated Vinyl nhìn 1 chiều và Die-Cut cắt chữ sắc nét. Chống nắng UV 3-5 năm, mockup thật trên kính tiệm, Freeship toàn nước Mỹ.',
    printMetaTitle: 'Thiết Kế Menu, Card, Flyer, Gift Card (Ready-to-Print) | Easy',
    printMetaDesc:
      'Thiết kế đồ họa chuyên nghiệp cho tiệm Nail, Spa & Nhà hàng tại Mỹ. Giao trọn bộ file Ready-to-Print (PDF CMYK 300DPI, chuẩn bleed Mỹ) cho Menu, Business Card, Flyer, Banner, Gift Card.',
    navLabel: 'Design & Print',
    navDropdown: {
      allLabel: 'Xem toàn bộ Shop Design & Print →',
      decalTitle: 'Window Decal',
      decalBadge: 'Freeship US',
      decalDesc: 'In hoàn chỉnh, chất liệu vinyl cao cấp & miễn phí ship toàn nước Mỹ.',
      printTitle: 'Menu, Card, Flyer, Banner & Gift Card',
      printBadge: 'Ready-to-Print',
      printDesc: 'Thiết kế chuyên nghiệp, giao file chuẩn in CMYK 300DPI sẵn sàng đi in.',
    },
    breadcrumbs: {
      home: 'Trang chủ',
      shop: 'Design & Print',
      decal: 'Window Decal',
      print: 'Ấn phẩm Ready-to-Print',
    },
    switcher: {
      all: 'Tất cả sản phẩm',
      decal: 'Window Decal (Freeship)',
      print: 'Ready-to-Print (Menu, Card, Flyer...)',
    },
    actions: {
      orderNow: 'Nhắn Messenger đặt hàng',
      viewDetail: 'Xem chi tiết',
      orderModalCta: 'Nhắn Messenger đặt mẫu này',
      viewCollection: 'Xem danh mục →',
      consultAll: 'Tư vấn trọn bộ qua Messenger',
      callNow: 'Gọi tư vấn: (347) 343-7224',
      closeModal: 'Đóng',
    },
    modalLabels: {
      deliverables: 'Bạn sẽ nhận được',
      bestFor: 'Phù hợp nhất cho',
      turnaround: 'Thời gian hoàn thành',
      specs: 'Thông số nổi bật',
      messengerHint: 'Nhắn trực tiếp Messenger để gửi kích thước / nội dung tiệm và nhận báo giá ngay.',
    },
    hubHero: {
      eyebrow: 'Easy Design & Print Shop',
      title: 'Nâng tầm diện mạo tiệm từ <em>mặt tiền kính</em> đến từng ấn phẩm.',
      subtitle:
        'Tất cả sản phẩm đều được đội ngũ Easy thiết kế 1-1 theo đúng phong cách thương hiệu tiệm bạn. Chọn Window Decal in hoàn chỉnh Freeship toàn Mỹ, hoặc các ấn phẩm Menu, Business Card, Flyer, Banner, Gift Card giao file Ready-to-Print siêu sắc nét.',
      primaryCta: 'Xem Window Decal (Freeship)',
      secondaryCta: 'Xem Ấn Phẩm Ready-to-Print',
      highlights: [
        'Thiết kế độc quyền 1-1 theo brand tiệm',
        'Window Decal in UV cao cấp + Freeship toàn Mỹ',
        'File Ready-to-Print chuẩn CMYK 300DPI mọi nhà in Mỹ',
        'Hỗ trợ tiếng Việt 100% qua Messenger',
      ],
    },
    hubCollections: {
      sectionLabel: '( 01 — 2 Dòng Sản Phẩm Chính )',
      sectionTitle: 'Chọn đúng giải pháp tiệm bạn đang cần.',
      sectionDesc:
        'Chúng tôi tách rõ 2 nhóm dịch vụ minh bạch để chủ tiệm dễ chọn: in hoàn chỉnh ship tận cửa (Window Decal) hoặc chỉ lấy file thiết kế chuẩn in tiết kiệm chi phí in ấn (Ready-to-Print).',
      decalCard: {
        badge: 'In hoàn chỉnh · Freeship toàn Mỹ',
        title: 'Window Decal Mặt Tiền',
        desc: 'Biến cửa kính trống thành bảng quảng cáo thu hút khách walk-in 24/7. In bằng mực UV chống phai màu ngoài trời, đa dạng chất liệu cao cấp và miễn phí giao hàng tận cửa tiệm trên 50 tiểu bang.',
        bullets: [
          'Thiết kế riêng & ghép mockup thật lên ảnh kính tiệm trước khi in',
          '2 chất liệu chuẩn Mỹ: Perforated nhìn 1 chiều & Die-Cut cắt chữ sắc nét',
          'Chống nắng mưa, bền màu 3–5 năm, dễ tự dán không bong bóng',
          'FREESHIP toàn nước Mỹ — đóng ống cứng bảo vệ an toàn',
        ],
        cta: 'Khám phá mẫu Window Decal →',
        image: '/assets/design-print/wd-storefront-oakgrove.webp',
      },
      printCard: {
        badge: 'Thiết kế chuyên nghiệp · Giao File Ready-to-Print',
        title: 'Menu · Business Card · Flyer · Banner · Gift Card',
        desc: 'Bộ ấn phẩm bán hàng đồng bộ giúp tiệm trông sang trọng và chốt khách nhanh hơn. Chúng tôi thiết kế chuyên nghiệp và bàn giao file Ready-to-Print chuẩn nhà in Mỹ để bạn chủ động in tại xưởng địa phương hoặc online.',
        bullets: [
          'Menu dịch vụ, Price List, Business Card, Flyer, Banner, Gift & Loyalty Card',
          'Bố cục tư duy bán hàng: làm nổi bật dịch vụ lời cao & gắn QR Code',
          'Giao file Ready-to-Print: PDF CMYK 300DPI, đúng kích thước & tràn lề (bleed)',
          'Chủ động in tại VistaPrint, GotPrint, Staples hoặc tiệm in gần nhà',
        ],
        cta: 'Khám phá danh mục Ready-to-Print →',
        image: '/assets/design-print/design-bcard-american.webp',
      },
    },
    decalHero: {
      eyebrow: 'Window Decal Shop · Freeship Toàn Nước Mỹ',
      title: 'Window Decal sắc nét — <em>hút khách walk-in</em> ngay từ ngoài đường.',
      subtitle:
        'Chất liệu vinyl nhập khẩu chuẩn thương mại Mỹ, mực in UV bền màu nắng gió, mẫu mã thiết kế riêng sang trọng theo đúng kích thước kính tiệm bạn. In xong đóng gói kỹ và FREESHIP tận nơi trên toàn nước Mỹ.',
      primaryCta: 'Nhắn Messenger nhận mockup miễn phí',
      secondaryCta: 'Xem bảng chất liệu',
      trustBadges: [
        'Freeship 50 tiểu bang Mỹ',
        'Mực UV chống phai 3–5 năm',
        'Mockup thật lên kính trước khi in',
        'Đa dạng mẫu mã Nail · Spa · Nhà hàng',
      ],
    },
    decalFilters: [
      { key: 'all', label: 'Tất cả mẫu' },
      { key: 'storefront', label: 'Full Mặt Tiền' },
      { key: 'perforated', label: 'Perforated 1 Chiều' },
      { key: 'die-cut', label: 'Die-Cut Cắt Chữ' },
    ],
    decalSectionHead: {
      label: '( Bộ Sưu Tập Window Decal )',
      title: 'Mẫu mã thiết kế chuyên nghiệp, in xong Freeship tận tiệm.',
      desc: 'Mọi mẫu dưới đây đều được chỉnh sửa hoàn toàn theo tên tiệm, danh sách dịch vụ, màu sắc thương hiệu và kích thước từng ô kính thực tế của bạn.',
    },
    decalMaterialsHead: {
      label: '( Chất Lượng Chất Liệu )',
      title: '2 dòng chất liệu vinyl cao cấp chuẩn Mỹ.',
      desc: 'Tùy hướng nắng, độ thoáng kính và phong cách tiệm, đội ngũ Easy sẽ tư vấn chất liệu đẹp nhất và bền nhất cho cửa kính nhà bạn.',
    },
    decalMaterials: [
      {
        num: '01',
        name: 'Perforated Vinyl (Decal Lưới 1 Chiều)',
        subtitle: 'Bán chạy nhất cho Full Mặt Tiền',
        image: '/assets/design-print/window-decal-perforated-oneway.webp',
        highlight: 'Bên ngoài nhìn hình ảnh quảng cáo rực rỡ — bên trong vẫn nhìn rõ ra bãi đậu xe.',
        bestFor: 'Ô kính lớn tiệm Nail, Spa, Salon, Nhà hàng muốn in hình dịch vụ nổi bật và giảm chói nắng.',
        features: ['Tỷ lệ lỗ 70/30 sắc nét', 'Giảm nhiệt & chói nắng trực tiếp', 'Giữ sáng tự nhiên bên trong tiệm'],
      },
      {
        num: '02',
        name: 'Vinyl Die-Cut (Cắt Chữ & Logo)',
        subtitle: 'Thoáng kính · Siêu sắc nét',
        image: '/assets/design-print/window-decal-die-cut-door.webp',
        highlight: 'Cắt bế sắc sảo từng nét chữ, logo, giờ mở cửa & mã QR — không có nền che tầm nhìn.',
        bestFor: 'Cửa ra vào (Front Door), giờ mở cửa, số điện thoại, website và logo thương hiệu.',
        features: ['Không nền, kính vẫn trong suốt 100%', 'Chịu nắng mưa bền đến 5 năm', 'Kèm transfer tape tự dán cực dễ'],
      },
    ],
    decalGuarantees: {
      label: '( Cam Kết Chất Lượng Easy )',
      title: 'Vì sao hàng trăm chủ tiệm chọn Window Decal tại Easy?',
      items: [
        {
          num: '01',
          title: 'Freeship Toàn Nước Mỹ',
          desc: 'Miễn phí 100% phí vận chuyển toàn bộ 50 tiểu bang. Đóng ống cứng chuyên dụng, giao tận cửa tiệm an toàn không gãy gập.',
        },
        {
          num: '02',
          title: 'Chất Liệu & Mực In Cao Cấp',
          desc: 'Dùng decal vinyl thương mại chống co ngót, mực UV độ phân giải cao chịu nắng nóng và mưa tuyết bền đẹp 3–5 năm.',
        },
        {
          num: '03',
          title: 'Thiết Kế Độc Quyền Theo Kính Thật',
          desc: 'Bạn chỉ cần chụp ảnh mặt tiền và gửi số đo — designer lên mockup ghép thẳng lên cửa kính tiệm bạn để duyệt trước khi in.',
        },
        {
          num: '04',
          title: 'Dễ Tự Dán Tiết Kiệm Tiền Thợ',
          desc: 'Keo thoát khí chống nổi bọt, kèm hướng dẫn tự dán từng bước dễ hiểu để tiệm có thể tự dán đẹp mà không tốn nhiều trăm đô thuê thợ.',
        },
      ],
    },
    printHero: {
      eyebrow: 'Ready-to-Print Design Studio',
      title: 'Thiết kế ấn phẩm chuyên nghiệp — <em>giao file Ready-to-Print</em> chuẩn Mỹ.',
      subtitle:
        'Từ Menu dịch vụ, Business Card, Flyer, Banner đến Gift Card & Loyalty Card — mọi thiết kế đều được chăm chút theo tư duy bán hàng và xuất file chuẩn in ấn Mỹ (CMYK, 300DPI, tràn lề chuẩn). Bạn nhận file và tự do in ở bất cứ đâu!',
      primaryCta: 'Nhắn Messenger đặt thiết kế',
      secondaryCta: 'Xem tiêu chuẩn file bàn giao',
      trustBadges: [
        'Giao File Ready-to-Print chuẩn CMYK 300DPI',
        'Thiết kế 1-1 không dùng mẫu rập khuôn',
        'Tương thích VistaPrint, GotPrint, Staples & xưởng local',
        'Chỉnh sửa kỹ đến khi bạn ưng ý',
      ],
      noticeTitle: 'Lưu ý minh bạch về hình thức giao hàng:',
      noticeDesc:
        'Nhóm sản phẩm Menu, Business Card, Flyer, Banner, Gift Card... tại đây là DỊCH VỤ THIẾT KẾ CHUYÊN NGHIỆP & GIAO FILE READY-TO-PRINT (không bao gồm in ấn & ship giấy). Nhờ đó bạn tiết kiệm tối đa chi phí trung gian và có thể mang file in lại bất kỳ lúc nào cần.',
    },
    printFilters: [
      { key: 'all', label: 'Tất cả sản phẩm' },
      { key: 'card', label: 'Business Card' },
      { key: 'gift-loyalty', label: 'Gift & Voucher Card' },
      { key: 'menu', label: 'Menu & Bảng Giá' },
      { key: 'flyer', label: 'Flyer & Brochure' },
      { key: 'combo', label: 'Banner & Brand Combo' },
    ],
    printSectionHead: {
      label: '( Danh Mục Thiết Kế Ready-to-Print )',
      title: 'Đầy đủ ấn phẩm bán hàng cho tiệm Nail, Spa & Nhà hàng.',
      desc: 'Chọn sản phẩm bạn cần bên dưới để xem chi tiết thông số file bàn giao, hoặc nhắn trực tiếp Messenger để thiết kế đồng bộ trọn bộ thương hiệu.',
    },
    printStandards: {
      label: '( Tiêu Chuẩn File Ready-to-Print )',
      title: 'Nhận file là gửi xưởng in được ngay — không lỗi màu, không cắt hụt.',
      desc: 'Rất nhiều chủ tiệm tự làm trên app điện thoại khi mang ra xưởng in bị mờ chữ, sai màu hoặc mất viền. File của Easy được chuẩn hóa đúng kỹ thuật nhà in Mỹ.',
      items: [
        {
          num: 'CMYK',
          title: 'Chuẩn Hệ Màu In Ấn',
          desc: 'Thiết lập đúng không gian màu CMYK giúp thành phẩm in ra sắc nét, đúng tone sang trọng như trên bản duyệt.',
        },
        {
          num: '300 DPI',
          title: 'Độ Phân Giải Siêu Nét',
          desc: 'Chữ nhỏ trên bảng giá, hình nail/món ăn và mã QR Code đều nét căng, hoàn toàn không bị nhòe hay vỡ hạt.',
        },
        {
          num: 'BLEED',
          title: 'Tràn Lề & Đường Cắt Chuẩn Mỹ',
          desc: 'Cài sẵn bleed 0.125" và safe margin theo thông số của VistaPrint, GotPrint, MOO, Staples hoặc xưởng in bạn chỉ định.',
        },
        {
          num: 'MULTI',
          title: 'Đủ Định Dạng Dễ Dùng',
          desc: 'Bàn giao PDF Print-Ready (kèm đường cắt), file PNG độ phân giải cao để đăng Facebook/Instagram và QR Code sắc nét.',
        },
      ],
    },
    process: {
      label: '( Quy Trình Đặt Hàng )',
      title: '4 bước gọn gàng, làm việc trực tiếp 1-1.',
      desc: 'Trao đổi nhanh gọn qua Messenger bằng tiếng Việt — rõ ràng tiến độ từ lúc lên ý tưởng đến lúc bàn giao.',
      decalSteps: [
        {
          num: '01',
          title: 'Gửi Ảnh & Số Đo Kính',
          desc: 'Chụp mặt tiền tiệm và đo chiều ngang × chiều cao từng ô kính, gửi qua Messenger cùng dịch vụ muốn nổi bật.',
        },
        {
          num: '02',
          title: 'Duyệt Mockup Lên Kính Thật',
          desc: 'Designer thiết kế mẫu riêng và ghép trực tiếp lên ảnh mặt tiền tiệm bạn để nhìn thấy thực tế trước khi in.',
        },
        {
          num: '03',
          title: 'In UV Cao Cấp & Kiểm Tra',
          desc: 'Chốt mẫu xong xưởng tiến hành in UV sắc nét trên chất liệu bạn chọn (Perforated / Die-Cut) và cắt chuẩn kích thước.',
        },
        {
          num: '04',
          title: 'Đóng Ống & Freeship Tận Tiệm',
          desc: 'Đóng ống cứng bảo vệ an toàn, gửi tracking và miễn phí giao hàng toàn nước Mỹ kèm hướng dẫn tự dán dễ dàng.',
        },
      ],
      printSteps: [
        {
          num: '01',
          title: 'Gửi Nội Dung & Phong Cách',
          desc: 'Nhắn Messenger gửi logo (nếu có), bảng giá/dịch vụ, màu sắc yêu thích và kích thước bạn dự định in.',
        },
        {
          num: '02',
          title: 'Lên Bố Cục Chuẩn Bán Hàng',
          desc: 'Designer sắp xếp lại nội dung khoa học, làm nổi bật combo/dịch vụ best-seller và tích hợp QR booking/review.',
        },
        {
          num: '03',
          title: 'Xem Bản Demo & Chỉnh Sửa',
          desc: 'Gửi bản xem trước trực quan để bạn kiểm tra chính tả, giá dịch vụ, số điện thoại và chỉnh sửa cho tới khi ưng ý.',
        },
        {
          num: '04',
          title: 'Bàn Giao File Ready-to-Print',
          desc: 'Xuất trọn bộ file PDF CMYK 300DPI chuẩn bleed gửi qua Email/Google Drive để bạn tải lên nhà in hoặc mang ra tiệm in ngay.',
        },
      ],
    },
    faqLabel: '( Câu Hỏi Thường Gặp )',
    faqTitle: 'Giải đáp nhanh trước khi đặt hàng.',
    decalFaqs: [
      {
        q: 'Window Decal có thực sự được Freeship toàn nước Mỹ không?',
        a: 'Đúng vậy! Tất cả đơn hàng Window Decal tại Easy Marketing đều được miễn phí vận chuyển (Freeship) tới toàn bộ 50 tiểu bang tại Mỹ, đóng gói trong ống cứng chắc chắn và có mã tracking theo dõi.',
      },
      {
        q: 'Tôi không rành đo kích thước kính thì đặt như thế nào?',
        a: 'Rất đơn giản! Bạn chỉ cần dùng thước dây đo chiều ngang × chiều cao phần kính lọt lòng (tính bằng inch) và chụp 1 tấm ảnh thẳng mặt tiền tiệm gửi qua Messenger. Đội ngũ Easy sẽ hướng dẫn kiểm tra lại để đảm bảo in vừa khít.',
      },
      {
        q: 'Nên chọn Perforated Vinyl hay Die-Cut cho tiệm của tôi?',
        a: 'Nếu muốn in hình dịch vụ lớn phủ kín ô kính nhưng bên trong vẫn nhìn ra được bãi đậu xe và chống nắng chói → chọn Perforated Vinyl. Nếu chỉ dán tên tiệm, giờ mở cửa, logo trên cửa ra vào → chọn Die-Cut cắt chữ không nền.',
      },
      {
        q: 'Window Decal dùng ngoài trời được bao lâu và có tự dán được không?',
        a: 'Sản phẩm dùng decal vinyl thương mại kết hợp mực UV ngoài trời nên bền màu trung bình 3–5 năm. Decal có rãnh thoát khí chống bọt nên chủ tiệm hoàn toàn có thể tự dán theo video/hướng dẫn chi tiết của Easy.',
      },
    ],
    printFaqs: [
      {
        q: 'Các sản phẩm Menu, Business Card, Flyer, Banner, Gift Card có in và ship không?',
        a: 'Không — nhóm sản phẩm này Easy chỉ cung cấp dịch vụ thiết kế chuyên nghiệp và giao trọn bộ file Ready-to-Print chuẩn nhà in Mỹ. Bạn sẽ toàn quyền sở hữu file để tự đặt in tại VistaPrint, GotPrint, Staples, UPrinting hoặc bất kỳ xưởng in nào gần tiệm với chi phí rẻ nhất.',
      },
      {
        q: 'File Ready-to-Print bao gồm những định dạng nào?',
        a: 'Bạn sẽ nhận file PDF chất lượng in ấn (CMYK, 300DPI, có tràn lề bleed 0.125" và crop marks đúng chuẩn nhà in Mỹ), kèm file hình ảnh độ phân giải cao (PNG/JPG) để bạn dễ dàng đăng Facebook, Instagram hoặc Google Maps.',
      },
      {
        q: 'Tôi chưa có hình ảnh dịch vụ hoặc logo đẹp thì có làm được không?',
        a: 'Hoàn toàn được! Đội ngũ Easy có kho ảnh bản quyền chuyên ngành Nails, Spa, Salon & Nhà hàng cực kỳ sắc nét và có thể hỗ trợ chỉnh sửa/làm mới logo đồng bộ với toàn bộ ấn phẩm.',
      },
      {
        q: 'Mất bao lâu thì nhận được bản thiết kế hoàn chỉnh?',
        a: 'Thông thường bản demo đầu tiên được gửi sau 2–3 ngày làm việc đối với Card, Flyer, Banner, Gift Card và 3–5 ngày đối với Menu nhiều trang. Sau khi bạn duyệt xong, chúng tôi xuất file Ready-to-Print ngay trong ngày.',
      },
    ],
    hubFaqs: [
      {
        q: 'Sự khác biệt giữa Window Decal và nhóm Menu/Card/Flyer/Banner/Gift Card là gì?',
        a: 'Window Decal được Easy thiết kế, in hoàn chỉnh bằng vật liệu vinyl cao cấp và FREESHIP tận cửa tiệm toàn nước Mỹ. Còn nhóm Menu, Business Card, Flyer, Banner, Gift Card... là dịch vụ thiết kế chuyên nghiệp giao file Ready-to-Print (CMYK 300DPI) để bạn chủ động in tại xưởng bạn chọn.',
      },
      {
        q: 'Tôi muốn làm đồng bộ cả Window Decal lẫn Menu, Gift Card cho tiệm mới mở có ưu đãi không?',
        a: 'Có! Khi đặt thiết kế đồng bộ nhiều hạng mục (Grand Opening Kit hoặc Rebranding), đội ngũ Easy thiết kế chung một ngôn ngữ màu sắc, font chữ, logo và luôn có mức giá combo tiết kiệm hơn nhiều so với làm lẻ.',
      },
      {
        q: 'Tôi muốn đặt hàng thì quy trình thanh toán và trao đổi như thế nào?',
        a: 'Bạn chỉ cần bấm nút "Nhắn Messenger đặt hàng" ở sản phẩm mong muốn. Chuyên viên hỗ trợ tiếng Việt 100% sẽ tư vấn mẫu, báo giá rõ ràng trước khi làm và hỗ trợ thanh toán tiện lợi qua Zelle, Venmo, PayPal hoặc Credit Card.',
      },
    ],
    bottomCta: {
      label: '( Bắt Đầu Ngay )',
      title: 'Muốn tiệm bạn nhìn <em>chuyên nghiệp</em> hơn ngay tuần này?',
      desc: 'Nhắn Messenger cho Easy Marketing để gửi ảnh mặt tiền hoặc danh sách dịch vụ. Chúng tôi tư vấn mẫu mã, chất liệu và báo giá rõ ràng trong vòng 2 giờ.',
      primary: 'Nhắn Messenger Đặt Hàng',
      secondary: 'Gọi: (347) 343-7224',
    },
    products: [
      // WINDOW DECAL PRODUCTS (In hoàn chỉnh + Freeship — gộp gọn theo đúng loại, click xem nhiều mẫu!)
      {
        id: 'wd-full-storefront',
        category: 'window-decal',
        filterKey: 'storefront',
        image: '/assets/design-print/wd-storefront-oakgrove.webp',
        gallery: [
          '/assets/design-print/wd-storefront-oakgrove.webp',
          '/assets/design-print/wd-storefront-ttnails.webp',
          '/assets/design-print/wd-storefront-pho.webp',
          '/assets/design-print/wd-storefront-garden.webp',
          '/assets/design-print/wd-storefront-headspa.webp',
          '/assets/design-print/wd-storefront-lumi.webp',
          '/assets/design-print/wd-storefront-blush.webp',
          '/assets/design-print/wd-storefront-mkblue.webp',
          '/assets/design-print/window-decal-gold-storefront.webp',
        ],
        badge: 'Best Seller',
        deliveryTag: 'In hoàn chỉnh · Freeship US',
        deliveryType: 'freeship',
        kicker: 'Full Storefront Window Decal',
        name: 'Window Decal Mặt Tiền (Full Storefront)',
        shortDesc: 'Thiết kế trọn bộ kính mặt tiền theo đúng ngành nghề & phong cách thương hiệu (Nail, Spa, Head Spa, Nhà hàng) — in UV & Freeship Mỹ.',
        fullDesc:
          'Dòng Window Decal mặt tiền bán chạy nhất cho tiệm Nail, Spa, Salon & Nhà hàng tại Mỹ. Bạn không bị giới hạn bảng màu hay mẫu cố định — bấm xem 9 mẫu thực tế bên cạnh để chọn phong cách yêu thích, designer sẽ thiết kế riêng theo đúng tên tiệm, dịch vụ và kích thước từng ô kính nhà bạn.',
        specs: ['Mực UV chống phai 3–5 năm', 'Tùy chọn mọi phong cách & màu sắc', 'Mockup lên đúng ảnh kính tiệm', 'Freeship toàn 50 bang Mỹ'],
        deliverables: [
          'Thiết kế độc quyền theo tên tiệm, danh sách dịch vụ & màu brand bạn chọn',
          'Bản mockup ghép thẳng lên đúng ảnh mặt tiền tiệm để duyệt trước khi in',
          'Bộ Window Decal in UV hoàn chỉnh cắt đúng kích thước từng ô kính',
          'Đóng ống cứng bảo vệ + Freeship toàn Mỹ + hướng dẫn tự dán không bọt khí',
        ],
        bestFor: 'Tiệm Nail Salon, Head Spa, Beauty Bar, Nhà hàng Việt & Cafe muốn hút khách walk-in từ xa.',
        turnaround: 'Thiết kế 2–3 ngày · In & Freeship 5–7 ngày làm việc',
      },
      {
        id: 'wd-perforated-oneway',
        category: 'window-decal',
        filterKey: 'perforated',
        image: '/assets/design-print/window-decal-perforated-oneway.webp',
        gallery: [
          '/assets/design-print/window-decal-perforated-oneway.webp',
          '/assets/design-print/wd-storefront-headspa.webp',
          '/assets/design-print/wd-storefront-pho.webp',
          '/assets/design-print/wd-storefront-ttnails.webp',
        ],
        badge: 'Chống Nắng 1 Chiều',
        deliveryTag: 'In hoàn chỉnh · Freeship US',
        deliveryType: 'freeship',
        kicker: 'Perforated Vinyl 70/30',
        name: 'Decal Lưới Nhìn 1 Chiều (Perforated Vinyl)',
        shortDesc: 'Ngoài nhìn hình in rõ nét 100%, trong tiệm vẫn nhìn ra bãi đậu xe bình thường. Vừa quảng cáo vừa chống nắng chói.',
        fullDesc:
          'Perforated Window Vinyl (tỷ lệ 70/30 cao cấp) là lựa chọn hàng đầu cho các mặt tiền hướng nắng hoặc cần sự riêng tư mà không muốn tiệm bị tối. Các lỗ siêu nhỏ giúp ánh sáng tự nhiên lọt vào trong khi mặt ngoài hiển thị hình ảnh sống động.',
        specs: ['Nhìn 1 chiều 70/30 cao cấp', 'Giảm nắng nóng & chói mắt', 'Giữ ánh sáng tự nhiên cho tiệm', 'Freeship toàn nước Mỹ'],
        deliverables: [
          'Thiết kế đồ họa full kính theo ngành nghề (Nail, Spa, Nhà hàng, Cafe)',
          'In trên chất liệu Perforated Vinyl thương mại cao cấp chống UV',
          'Cắt sẵn từng panel chính xác theo số đo kính của bạn',
          'Đóng ống cứng & Freeship toàn nước Mỹ',
        ],
        bestFor: 'Mặt tiền kính lớn bị nắng chiếu trực tiếp, tiệm Nail, Nhà hàng, Cafe, Phòng khám.',
        turnaround: 'Thiết kế 2–3 ngày · In & Freeship 5–7 ngày làm việc',
      },
      {
        id: 'wd-diecut-door-hours',
        category: 'window-decal',
        filterKey: 'die-cut',
        image: '/assets/design-print/window-decal-die-cut-door.webp',
        gallery: [
          '/assets/design-print/window-decal-die-cut-door.webp',
          '/assets/design-print/wd-storefront-oakgrove.webp',
          '/assets/design-print/wd-storefront-mkblue.webp',
          '/assets/design-print/window-decal-gold-storefront.webp',
        ],
        badge: 'Phổ Biến',
        deliveryTag: 'In hoàn chỉnh · Freeship US',
        deliveryType: 'freeship',
        kicker: 'Die-Cut Vinyl Lettering',
        name: 'Decal Cửa Ra Vào: Logo, Giờ Mở Cửa & QR Code',
        shortDesc: 'Cắt bế chữ & logo sắc nét không nền, tích hợp QR Booking / Google Review giúp cửa ra vào gọn gàng và sang trọng.',
        fullDesc:
          'Vinyl Die-Cut cắt sắc nét từng ký tự, không có lớp nền nhựa thừa nên giữ cửa kính trong suốt 100%. Gồm Logo, tên tiệm, Business Hours, số điện thoại, social media và mã QR quét đặt lịch hoặc xem menu.',
        specs: ['Cắt bế chữ không nền siêu nét', 'Bền ngoài trời đến 5 năm', 'Tùy chọn Trắng / Vàng Gold / Đen', 'Freeship toàn nước Mỹ'],
        deliverables: [
          'Thiết kế bố cục cửa ra vào cân đối, dễ đọc theo đúng kích thước kính',
          'Decal vinyl cao cấp cắt bế sắc nét, ép sẵn transfer tape dễ tự dán',
          'Tích hợp QR Code Booking, Website hoặc Google Review',
          'Freeship tận nơi trên toàn nước Mỹ',
        ],
        bestFor: 'Mọi cửa ra vào (Front Door) của tiệm Nail, Spa, Salon, Nhà hàng, Văn phòng.',
        turnaround: 'Thiết kế 1–2 ngày · Cắt & Freeship 4–6 ngày làm việc',
      },

      // READY-TO-PRINT DESIGN PRODUCTS (Chỉ giao file Ready-to-Print — mỗi danh mục 1 mục rõ ràng, click xem nhiều mẫu!)
      {
        id: 'rtp-business-card-qr',
        category: 'ready-to-print',
        filterKey: 'card',
        image: '/assets/design-print/design-bcard-american.webp',
        gallery: [
          '/assets/design-print/design-bcard-american.webp',
          '/assets/design-print/design-bcard-bellagio.webp',
          '/assets/design-print/design-bcard-barebuff.webp',
          '/assets/design-print/design-bcard-hair.webp',
          '/assets/design-print/design-bcard-market.webp',
        ],
        badge: 'Best Seller',
        deliveryTag: 'File Ready-to-Print',
        deliveryType: 'ready-print',
        kicker: 'Business Card & Appointment Card',
        name: 'Thiết Kế Business Card & Appointment Card',
        shortDesc: 'Thiết kế danh thiếp 2 mặt chuẩn Mỹ (3.5×2"), tích hợp lịch hẹn Next Appointment, dịch vụ & QR Booking/Google Maps.',
        fullDesc:
          'Xem đủ 5 mẫu Business Card & Appointment Card thực tế từ tiệm Nail, Hair Salon đến siêu thị địa phương. Mặt trước khẳng định nhận diện thương hiệu sang trọng, mặt sau tối ưu thông tin liên hệ, giờ mở cửa, ô ghi lịch hẹn hoặc QR Code quét đặt lịch nhanh.',
        specs: ['Chuẩn khổ Mỹ 3.5 × 2 inch', 'Thiết kế 2 mặt sắc nét', 'Tích hợp QR Booking / Review', 'File PDF CMYK 300DPI + Bleed'],
        deliverables: [
          'Thiết kế 2 mặt Business Card hoặc Appointment Card đồng bộ brand',
          'Tạo sẵn mã QR Booking / Website / Google Maps sắc nét dạng vector',
          'File PDF Ready-to-Print chuẩn VistaPrint, MOO, GotPrint (kèm bleed 0.125")',
        ],
        bestFor: 'Tiệm Nail, Spa, Hair Salon, Nhà hàng, Chợ & Doanh nghiệp địa phương tại Mỹ.',
        turnaround: 'Bản demo đầu trong 1–2 ngày làm việc',
      },
      {
        id: 'rtp-gift-loyalty-card',
        category: 'ready-to-print',
        filterKey: 'gift-loyalty',
        image: '/assets/design-print/design-gift-signature.webp',
        gallery: [
          '/assets/design-print/design-gift-signature.webp',
          '/assets/design-print/design-voucher-vip.webp',
          '/assets/design-print/print-loyalty-gift-card-kit.webp',
        ],
        badge: 'Tăng Khách Quay Lại',
        deliveryTag: 'File Ready-to-Print',
        deliveryType: 'ready-print',
        kicker: 'Gift Card · Voucher · Loyalty Card',
        name: 'Thiết Kế Gift Card, Voucher & Loyalty Card',
        shortDesc: 'Thiết kế Gift Certificate sang trọng cho mùa lễ, Voucher giảm giá gắn QR & Loyalty Card tích điểm giữ chân khách cũ.',
        fullDesc:
          'Bộ ấn phẩm tạo doanh thu cực lớn dịp lễ (Valentine, Mother’s Day, Christmas) và kích thích khách quay lại đều đặn. Thiết kế đẹp mắt để khách giữ trong ví, rõ mệnh giá, hạn dùng, mã QR booking và chuẩn kích thước in giấy dày hoặc thẻ PVC.',
        specs: ['Gift Certificate & Voucher 2 mặt', 'Loyalty Card ô đóng dấu rõ ràng', 'Chuẩn thẻ giấy dày hoặc PVC', 'File CMYK 300DPI Ready-to-Print'],
        deliverables: [
          'Thiết kế 2 mặt Gift Card, Gift Certificate, Voucher hoặc Loyalty Card theo yêu cầu',
          'File PDF Ready-to-Print đúng thông số nhà in Mỹ (kèm bleed chuẩn)',
          'Kèm ảnh mockup đẹp để tiệm đăng bài quảng cáo trên Facebook & Instagram',
        ],
        bestFor: 'Tiệm Nail, Spa, Massage, Hair Salon, Cafe & Boba muốn bán Gift Card và giữ khách quay lại.',
        turnaround: 'Bản demo đầu trong 2 ngày làm việc',
      },
      {
        id: 'rtp-service-menu',
        category: 'ready-to-print',
        filterKey: 'menu',
        image: '/assets/design-print/print-menu-card-clean.webp',
        gallery: [
          '/assets/design-print/print-menu-card-clean.webp',
          '/assets/design-print/print-flat-flyer-menu.webp',
          '/assets/design-print/print-trifold-brochure.webp',
        ],
        badge: 'Phổ Biến',
        deliveryTag: 'File Ready-to-Print',
        deliveryType: 'ready-print',
        kicker: 'Service Menu & Price List Design',
        name: 'Thiết Kế Menu & Bảng Giá Chuyên Nghiệp',
        shortDesc: 'Thiết kế layout menu dễ đọc, nhấn mạnh combo & dịch vụ lời cao — giao file Ready-to-Print để bạn tự in theo mọi kích thước.',
        fullDesc:
          'Menu được thiết kế theo tư duy bán hàng cho khách Mỹ: phân nhóm khoa học, chữ sắc nét, highlight Best-Seller & Add-on giúp tăng giá trị hóa đơn. Chỉ giao trọn bộ file Ready-to-Print (CMYK 300DPI) để bạn tự in 1 tờ, gấp hay đóng cuốn tại bất kỳ nhà in nào.',
        specs: ['PDF CMYK 300DPI chuẩn in', 'Tràn lề Bleed 0.125" chuẩn Mỹ', 'Tùy chỉnh đúng khổ giấy tiệm cần', 'Kèm bản Digital xem điện thoại'],
        deliverables: [
          'Thiết kế trọn bộ layout menu theo đúng danh sách dịch vụ & phong cách brand',
          'File PDF Ready-to-Print (CMYK 300DPI + Crop Marks + Bleed)',
          'Bản Digital Menu sắc nét để đăng Facebook, Website & Google Maps',
          'Hỗ trợ chỉnh sửa nội dung, giá & bố cục đến khi bạn duyệt in',
        ],
        bestFor: 'Nail Salon, Spa, Nhà hàng, Cafe & Boba cần file thiết kế menu sắc nét để tự đi in.',
        turnaround: 'Bản demo đầu trong 2–4 ngày làm việc',
      },
      {
        id: 'rtp-flyer-brochure',
        category: 'ready-to-print',
        filterKey: 'flyer',
        image: '/assets/design-print/print-trifold-brochure.webp',
        gallery: [
          '/assets/design-print/print-trifold-brochure.webp',
          '/assets/design-print/print-flat-flyer-menu.webp',
          '/assets/design-print/design-voucher-vip.webp',
        ],
        deliveryTag: 'File Ready-to-Print',
        deliveryType: 'ready-print',
        kicker: 'Flyer · Brochure · Coupon',
        name: 'Thiết Kế Flyer, Brochure Gấp & Coupon Quảng Cáo',
        shortDesc: 'Thiết kế Flyer 1–2 mặt, Brochure gấp 2/3 & Coupon ưu đãi có mã QR scan đặt lịch — tối ưu chuyển đổi cho khai trương & mùa lễ.',
        fullDesc:
          'Mỗi tờ Flyer hay Brochure gấp đều được căn chuẩn đường cấn gấp & tràn lề nhà in Mỹ, trình bày hook ưu đãi nổi bật trong 3 giây cùng nút hành động rõ ràng (Call / Scan QR / Bring this flyer).',
        specs: ['Flyer 1–2 mặt hoặc Brochure gấp', 'Chuẩn khổ 4×6", 5×7", 8.5×11"', 'Tư duy marketing hút khách', 'File Ready-to-Print CMYK'],
        deliverables: [
          'Thiết kế Flyer, Coupon hoặc Bi-Fold/Tri-Fold Brochure theo mục tiêu chiến dịch',
          'File PDF Ready-to-Print chuẩn bleed 0.125" cho mọi nhà in Mỹ',
          'Tặng kèm bản hình ảnh sắc nét để đăng Facebook & Instagram đồng bộ',
        ],
        bestFor: 'Khai trương (Grand Opening), khuyến mãi mùa lễ, đặt quầy lễ tân hoặc kẹp túi take-out.',
        turnaround: 'Bản demo đầu trong 2 ngày làm việc',
      },
      {
        id: 'rtp-banner-combo-kit',
        category: 'ready-to-print',
        filterKey: 'combo',
        image: '/assets/design-print/print-brand-promo-kit.webp',
        gallery: [
          '/assets/design-print/print-brand-promo-kit.webp',
          '/assets/design-print/design-bcard-bellagio.webp',
          '/assets/design-print/design-gift-signature.webp',
          '/assets/design-print/print-loyalty-gift-card-kit.webp',
        ],
        badge: 'Tiết Kiệm Nhất',
        deliveryTag: 'File Ready-to-Print',
        deliveryType: 'ready-print',
        kicker: 'Banner · Poster · Brand Combo Kit',
        name: 'Banner, Poster & Combo Bộ Ấn Phẩm Đồng Bộ',
        shortDesc: 'Thiết kế Banner khổ lớn, Poster/Standee hoặc trọn bộ 4–5 ấn phẩm đồng nhất (Menu + Card + Flyer + Gift Card + Banner).',
        fullDesc:
          'Dành cho tiệm cần thiết kế Banner khai trương/tuyển thợ, Poster tường hoặc làm trọn bộ ấn phẩm khởi động đồng nhất một ngôn ngữ màu sắc, font chữ và logo — toàn bộ xuất file Ready-to-Print sắc nét không vỡ hình.',
        specs: ['Xuất file khổ lớn không vỡ nét', 'Đồng bộ 100% nhận diện brand', 'Tiết kiệm khi đặt combo nhiều món', 'Trọn bộ file Ready-to-Print'],
        deliverables: [
          'Thiết kế Banner/Poster hoặc trọn bộ ấn phẩm đồng bộ theo yêu cầu của tiệm',
          'Thư mục Google Drive phân loại gọn từng file PDF Ready-to-Print (CMYK 300DPI)',
          'Kèm bộ file ảnh PNG chuẩn đẹp để đăng Facebook, Instagram & Google Business',
        ],
        bestFor: 'Tiệm Nail, Spa, Salon & Nhà hàng khai trương, chạy chương trình sale hoặc Rebrand.',
        turnaround: 'Banner 2 ngày · Combo trọn bộ 5–7 ngày làm việc',
      },
    ],
  },

  en: {
    hubMetaTitle: 'Design & Print Shop: Window Decals & Print-Ready Files | Easy',
    hubMetaDesc:
      'Custom Design & Print shop for U.S. nail salons, spas & restaurants: UV Window Decals with Free U.S. Shipping & press-ready CMYK 300DPI Menus, Cards, Flyers, Banners & Gift Cards.',
    decalMetaTitle: 'Custom Storefront Window Decals — Free U.S. Shipping | Easy',
    decalMetaDesc:
      'Order custom-designed storefront window decals for nail salons, spas & restaurants. Perforated one-way vinyl & precision die-cut lettering. UV weatherproof & Free Shipping across all 50 states.',
    printMetaTitle: 'Print-Ready Menu, Card, Flyer & Gift Card Design | Easy',
    printMetaDesc:
      'Custom marketing-driven print design for U.S. salons, spas & restaurants. Receive press-ready CMYK 300DPI PDF files with U.S. bleed standards for Menus, Business Cards, Flyers, Banners & Gift Cards.',
    navLabel: 'Design & Print',
    navDropdown: {
      allLabel: 'Browse All Design & Print →',
      decalTitle: 'Window Decals',
      decalBadge: 'Free US Ship',
      decalDesc: 'Custom designed, commercial UV printed & shipped free nationwide.',
      printTitle: 'Menus, Cards, Flyers, Banners & Gift Cards',
      printBadge: 'Ready-to-Print',
      printDesc: 'Pro 1-on-1 design delivered as press-ready CMYK 300DPI files.',
    },
    breadcrumbs: {
      home: 'Home',
      shop: 'Design & Print',
      decal: 'Window Decals',
      print: 'Ready-to-Print Design',
    },
    switcher: {
      all: 'All Products',
      decal: 'Window Decals (Free Ship)',
      print: 'Ready-to-Print (Menus, Cards, Flyers...)',
    },
    actions: {
      orderNow: 'Order on Messenger',
      viewDetail: 'View Details',
      orderModalCta: 'Order This Design on Messenger',
      viewCollection: 'Explore Collection →',
      consultAll: 'Get Custom Quote on Messenger',
      callNow: 'Call: (347) 343-7224',
      closeModal: 'Close',
    },
    modalLabels: {
      deliverables: "What's included",
      bestFor: 'Best suited for',
      turnaround: 'Estimated turnaround',
      specs: 'Key specifications',
      messengerHint: 'Message us directly with your window measurements or menu details for an instant quote.',
    },
    hubHero: {
      eyebrow: 'Easy Design & Print Shop',
      title: 'Upgrade your shop from <em>storefront glass</em> to every printed piece.',
      subtitle:
        'Every product is custom designed 1-on-1 around your brand by Easy Marketing’s creative team. Order commercial-grade Window Decals printed & shipped free nationwide, or press-ready design files for Menus, Business Cards, Flyers, Banners & Gift Cards.',
      primaryCta: 'Shop Window Decals (Free Ship)',
      secondaryCta: 'Shop Ready-to-Print Design',
      highlights: [
        '100% custom 1-on-1 design tailored to your brand',
        'Window Decals: UV printed + Free U.S. Shipping',
        'Ready-to-Print files: CMYK 300DPI with U.S. bleed',
        'Fast bilingual English & Vietnamese Messenger support',
      ],
    },
    hubCollections: {
      sectionLabel: '( 01 — Two Clear Collections )',
      sectionTitle: 'Pick the exact fulfillment model your shop needs.',
      sectionDesc:
        'We separate physical storefront decals (printed & shipped free) from digital press-ready design files so you always know exactly what you receive with zero hidden markups.',
      decalCard: {
        badge: 'Printed & Shipped · Free U.S. Shipping',
        title: 'Storefront Window Decals',
        desc: 'Turn blank plaza windows into a 24/7 walk-in magnet. Commercial UV inks built for sun and weather, premium vinyl stocks, real storefront mockup approval, and Free Shipping to all 50 states.',
        bullets: [
          'Custom designed & mocked up on your actual storefront photo first',
          '2 commercial materials: Perforated 1-Way Vision & precision Die-Cut Vinyl',
          'UV weather-resistant (3–5 year durability) & bubble-free DIY application',
          'FREE SHIPPING nationwide in crush-proof protective tubes',
        ],
        cta: 'Explore Window Decals →',
        image: '/assets/design-print/wd-storefront-oakgrove.webp',
      },
      printCard: {
        badge: 'Pro Custom Design · Ready-to-Print Files Only',
        title: 'Menus · Business Cards · Flyers · Banners · Gift Cards',
        desc: 'Cohesive print collateral engineered to boost average tickets and repeat visits. We design every piece to U.S. print-shop specifications and deliver ready-to-print files so you can print anywhere at cost.',
        bullets: [
          'Service Menus, Price Lists, Business Cards, Flyers, Banners & Gift/Loyalty Cards',
          'Conversion-first layouts highlighting high-margin services & QR booking',
          'Press-ready PDFs (CMYK, 300DPI, 0.125" bleed & crop marks)',
          'Print anytime at VistaPrint, GotPrint, Staples, MOO or your local shop',
        ],
        cta: 'Explore Ready-to-Print Catalog →',
        image: '/assets/design-print/design-bcard-american.webp',
      },
    },
    decalHero: {
      eyebrow: 'Window Decal Shop · Free U.S. Shipping',
      title: 'High-impact Window Decals — <em>attract walk-ins</em> from the parking lot.',
      subtitle:
        'Commercial-grade U.S. vinyl stocks, outdoor UV inks built to last 3–5 years, and bespoke designs matched to your exact glass panes. Printed to order and shipped FREE anywhere in the United States.',
      primaryCta: 'Get a Free Storefront Mockup',
      secondaryCta: 'Compare Vinyl Materials',
      trustBadges: [
        'Free Shipping Across All 50 States',
        '3–5 Year UV Outdoor Durability',
        'Real Storefront Photo Mockup Before Print',
        'Tailored for Nails · Spa · Restaurants',
      ],
    },
    decalFilters: [
      { key: 'all', label: 'All Styles' },
      { key: 'storefront', label: 'Full Storefront' },
      { key: 'perforated', label: 'Perforated 1-Way' },
      { key: 'die-cut', label: 'Die-Cut Lettering' },
    ],
    decalSectionHead: {
      label: '( Window Decal Catalog )',
      title: 'Custom-crafted styles, UV printed & shipped free to your door.',
      desc: 'Every style below is fully customized with your business name, service list, brand palette, and exact window pane dimensions.',
    },
    decalMaterialsHead: {
      label: '( Commercial Vinyl Quality )',
      title: '2 premium vinyl materials built for U.S. storefronts.',
      desc: 'Depending on sunlight, visibility, and salon vibe, we recommend the ideal material so your storefront looks crisp for years.',
    },
    decalMaterials: [
      {
        num: '01',
        name: 'Perforated Vinyl (One-Way Vision)',
        subtitle: 'Best Seller for Full Glass Panels',
        image: '/assets/design-print/window-decal-perforated-oneway.webp',
        highlight: 'Vibrant full-color graphics from outside — clear view out to the parking lot from inside.',
        bestFor: 'Large storefront windows wanting bold service photography plus glare and heat reduction.',
        features: ['Crisp 70/30 micro-perforation', 'Blocks harsh afternoon glare', 'Preserves natural indoor daylight'],
      },
      {
        num: '02',
        name: 'Die-Cut Vinyl (Cut Letters & Logo)',
        subtitle: 'Clean Glass · Razor-Sharp Edges',
        image: '/assets/design-print/window-decal-die-cut-door.webp',
        highlight: 'Precision-cut logo, hours, phone & QR code with zero background film obstructing visibility.',
        bestFor: 'Entrance doors, business hours, suite numbers, social handles, and minimalist logos.',
        features: ['100% clear open glass around text', 'Up to 5-year outdoor weather rating', 'Pre-masked with transfer tape for easy DIY'],
      },
    ],
    decalGuarantees: {
      label: '( The Easy Quality Promise )',
      title: 'Why local business owners choose Easy Window Decals.',
      items: [
        {
          num: '01',
          title: 'Free U.S. Nationwide Shipping',
          desc: 'Zero shipping charges to all 50 states. Carefully rolled in crush-proof mailing tubes with full tracking to your shop door.',
        },
        {
          num: '02',
          title: 'Outdoor UV Commercial Grade',
          desc: 'We print with fade-resistant UV inks on commercial vinyl rated for 3–5 years against sun, rain, and seasonal temperature swings.',
        },
        {
          num: '03',
          title: 'Mockup on Your Actual Glass First',
          desc: 'Send us one storefront photo and measurements — our designers overlay the artwork onto your real windows before anything goes to print.',
        },
        {
          num: '04',
          title: 'Easy Bubble-Free Self-Install',
          desc: 'Air-release adhesive channels and step-by-step instructions help you apply panels smoothly without paying hundreds for local installers.',
        },
      ],
    },
    printHero: {
      eyebrow: 'Ready-to-Print Design Studio',
      title: 'Agency-grade print design — delivered as <em>Ready-to-Print</em> files.',
      subtitle:
        'From Service Menus, Business Cards, and Flyers to Banners, Gift Cards & Loyalty Cards — every layout is crafted to convert customers and exported to strict U.S. print specs (CMYK, 300DPI, proper bleed). You own the files and print anywhere you like.',
      primaryCta: 'Order Custom Design on Messenger',
      secondaryCta: 'See File Specifications',
      trustBadges: [
        'Press-Ready CMYK 300DPI PDF Files',
        '100% Custom Layout — Zero Generic Templates',
        'Compatible with VistaPrint, GotPrint, MOO & Staples',
        'Revisions Included Until Approved',
      ],
      noticeTitle: 'Clear digital delivery policy:',
      noticeDesc:
        'All items in this collection (Menus, Business Cards, Flyers, Banners, Gift Cards, etc.) are PROFESSIONAL DESIGN SERVICES delivered as READY-TO-PRINT DIGITAL FILES (physical printing & paper shipping are not included). You avoid printing markups and can reprint anytime.',
    },
    printFilters: [
      { key: 'all', label: 'All Products' },
      { key: 'card', label: 'Business Cards' },
      { key: 'gift-loyalty', label: 'Gift & Voucher Cards' },
      { key: 'menu', label: 'Menus & Price Lists' },
      { key: 'flyer', label: 'Flyers & Brochures' },
      { key: 'combo', label: 'Banners & Brand Combo' },
    ],
    printSectionHead: {
      label: '( Ready-to-Print Design Catalog )',
      title: 'Every printed touchpoint your salon or restaurant needs.',
      desc: 'Explore individual print design products below or bundle multiple pieces for a completely unified brand refresh.',
    },
    printStandards: {
      label: '( Press-Ready File Standards )',
      title: 'Upload straight to any U.S. printer — zero color shifts or cropped edges.',
      desc: 'DIY phone apps often produce blurry text, shifted colors, or cut-off borders. Every Easy file is pre-flighted to commercial U.S. press standards.',
      items: [
        {
          num: 'CMYK',
          title: 'True Press Color Space',
          desc: 'Built in calibrated CMYK so rich blacks, golds, and brand hues print accurately without dull surprises.',
        },
        {
          num: '300 DPI',
          title: 'Razor-Sharp Resolution',
          desc: 'Fine pricing typography, nail/food photography, and scannable QR codes stay crisp at every size.',
        },
        {
          num: 'BLEED',
          title: 'U.S. Bleed & Safe Margins',
          desc: 'Formatted with standard 0.125" bleed and crop marks matching VistaPrint, GotPrint, MOO, Staples, or your local printer.',
        },
        {
          num: 'MULTI',
          title: 'Print + Social Formats',
          desc: 'Includes press-ready PDF files plus high-resolution PNG previews ready to post on Facebook, Instagram & Google Maps.',
        },
      ],
    },
    process: {
      label: '( Simple 4-Step Process )',
      title: 'Fast, clear 1-on-1 collaboration from start to finish.',
      desc: 'Chat directly with our design team on Messenger — transparent turnaround with zero complicated forms.',
      decalSteps: [
        {
          num: '01',
          title: 'Send Photo & Glass Sizes',
          desc: 'Snap a straight-on photo of your storefront and send the width × height (in inches) of each window pane via Messenger.',
        },
        {
          num: '02',
          title: 'Approve Real Storefront Mockup',
          desc: 'We design your custom graphics and place them directly onto your storefront photo so you can review and tweak freely.',
        },
        {
          num: '03',
          title: 'Commercial UV Printing',
          desc: 'Once approved, we UV-print on your chosen vinyl (Perforated or Die-Cut) and precision-cut each panel.',
        },
        {
          num: '04',
          title: 'Free Shipping Nationwide',
          desc: 'Packed in heavy-duty protective tubes and shipped FREE across the U.S. with tracking and easy install instructions.',
        },
      ],
      printSteps: [
        {
          num: '01',
          title: 'Share Content & Brand Vibe',
          desc: 'Send your logo (if available), service/price list, preferred colors, and target print dimensions on Messenger.',
        },
        {
          num: '02',
          title: 'Sales-Focused Layout Design',
          desc: 'Our designers structure your layout to spotlight high-margin combos, best-sellers, and QR booking/review links.',
        },
        {
          num: '03',
          title: 'Review Proof & Refine',
          desc: 'Check spelling, prices, contact info, and styling. We refine the artwork until every detail looks spotless.',
        },
        {
          num: '04',
          title: 'Receive Ready-to-Print Files',
          desc: 'Download your press-ready CMYK 300DPI PDFs via Email/Google Drive and send directly to your preferred printer.',
        },
      ],
    },
    faqLabel: '( Frequently Asked Questions )',
    faqTitle: 'Quick answers before you order.',
    decalFaqs: [
      {
        q: 'Is shipping really free across the United States for Window Decals?',
        a: 'Yes! Every Window Decal order includes 100% Free Shipping to all 50 U.S. states, safely packed in crush-proof tubes with tracking.',
      },
      {
        q: 'How do I measure my storefront windows accurately?',
        a: 'Simply measure the visible glass width × height (in inches) inside the frame for each pane and send a straight-on photo of your storefront on Messenger. Our team double-checks everything before printing.',
      },
      {
        q: 'Should I pick Perforated Vinyl or Die-Cut Vinyl?',
        a: 'Choose Perforated Vinyl for large full-color window graphics that still let you see out and reduce sun glare. Choose Die-Cut for crisp logo, business hours, and QR lettering on clear entrance doors.',
      },
      {
        q: 'How long do the decals last and can we install them ourselves?',
        a: 'Our outdoor UV-printed commercial vinyl lasts 3–5 years on average. Air-release adhesive and our step-by-step guide make DIY installation straightforward without hiring expensive sign crews.',
      },
    ],
    printFaqs: [
      {
        q: 'Do you print and ship Menus, Business Cards, Flyers, Banners, or Gift Cards?',
        a: 'No — this collection is strictly our professional design service delivering Ready-to-Print digital files. You avoid print middleman markups and can print exact quantities whenever you need at VistaPrint, GotPrint, Staples, MOO, or your local printer.',
      },
      {
        q: 'Which file formats do I receive?',
        a: 'You receive press-ready PDF files (CMYK, 300DPI, 0.125" bleed and crop marks) ready for immediate printing, plus high-resolution PNG/JPG previews for posting on Facebook, Instagram, and Google Maps.',
      },
      {
        q: "What if I don't have high-res photos or a polished logo yet?",
        a: 'No problem at all! We have a curated library of commercial nail, spa, beauty, and restaurant imagery and can refresh your logo so every printed piece looks cohesive.',
      },
      {
        q: 'How fast is the design turnaround?',
        a: 'First proofs are typically ready in 2–3 business days for Business Cards, Flyers, Banners, and Gift Cards, and 3–5 business days for multi-page Menus. Final press-ready files are exported the same day you approve.',
      },
    ],
    hubFaqs: [
      {
        q: 'What is the difference between Window Decals and the Ready-to-Print collection?',
        a: 'Window Decals are designed, commercially UV printed, and shipped FREE anywhere in the U.S. Menus, Business Cards, Flyers, Banners, and Gift Cards are custom designed and delivered as Ready-to-Print CMYK 300DPI digital files so you can print anywhere.',
      },
      {
        q: 'Can I bundle Window Decals with a full print design kit for a grand opening?',
        a: 'Yes! Bundling storefront decals with menus, cards, flyers, and gift cards ensures 100% visual consistency across your entire shop — and comes with special bundle pricing.',
      },
      {
        q: 'How do I place an order and pay?',
        a: 'Click "Order on Messenger" on any product card. Our bilingual team will confirm specs, send a clear quote upfront, and accept Zelle, Venmo, PayPal, or Credit Card.',
      },
    ],
    bottomCta: {
      label: '( Ready to Upgrade? )',
      title: 'Give your shop a <em>standout look</em> this week.',
      desc: 'Message Easy Marketing on Messenger with your storefront photo or print wishlist. Get design recommendations and a transparent quote within 2 hours.',
      primary: 'Order on Messenger Now',
      secondary: 'Call: (347) 343-7224',
    },
    products: [
      // WINDOW DECAL PRODUCTS (Consolidated by type — click to view full sample gallery!)
      {
        id: 'wd-full-storefront',
        category: 'window-decal',
        filterKey: 'storefront',
        image: '/assets/design-print/wd-storefront-oakgrove.webp',
        gallery: [
          '/assets/design-print/wd-storefront-oakgrove.webp',
          '/assets/design-print/wd-storefront-ttnails.webp',
          '/assets/design-print/wd-storefront-pho.webp',
          '/assets/design-print/wd-storefront-garden.webp',
          '/assets/design-print/wd-storefront-headspa.webp',
          '/assets/design-print/wd-storefront-lumi.webp',
          '/assets/design-print/wd-storefront-blush.webp',
          '/assets/design-print/wd-storefront-mkblue.webp',
          '/assets/design-print/window-decal-gold-storefront.webp',
        ],
        badge: 'Best Seller',
        deliveryTag: 'Printed · Free US Ship',
        deliveryType: 'freeship',
        kicker: 'Full Storefront Window Decal',
        name: 'Full Storefront Window Decal Suite',
        shortDesc: 'Custom storefront graphics in any color & aesthetic for nail salons, spas & restaurants — UV printed & shipped free nationwide.',
        fullDesc:
          'Our top-selling storefront transformation for U.S. nail salons, head spas, beauty bars, and Vietnamese restaurants. Browse all 9 real client styles in the gallery — every set is custom-designed around your logo, services, brand palette, and exact window pane dimensions.',
        specs: ['3–5 yr UV outdoor inks', 'Any color palette or industry', 'Real storefront mockup first', 'Free U.S. Shipping'],
        deliverables: [
          'Custom artwork tailored to your business name, services & brand colors',
          'Realistic mockup placed directly onto your storefront photo before printing',
          'Commercial UV-printed window panels precision-trimmed to each pane',
          'Crush-proof tube packaging + Free U.S. Shipping + DIY install guide',
        ],
        bestFor: 'Nail salons, head spas, beauty studios & restaurants seeking high walk-in visibility.',
        turnaround: 'Design 2–3 days · Print & Free Ship 5–7 business days',
      },
      {
        id: 'wd-perforated-oneway',
        category: 'window-decal',
        filterKey: 'perforated',
        image: '/assets/design-print/window-decal-perforated-oneway.webp',
        gallery: [
          '/assets/design-print/window-decal-perforated-oneway.webp',
          '/assets/design-print/wd-storefront-headspa.webp',
          '/assets/design-print/wd-storefront-pho.webp',
          '/assets/design-print/wd-storefront-ttnails.webp',
        ],
        badge: 'One-Way Vision',
        deliveryTag: 'Printed · Free US Ship',
        deliveryType: 'freeship',
        kicker: 'Perforated Vinyl 70/30',
        name: 'One-Way Vision Perforated Window Graphic',
        shortDesc: 'Full-color branding visible outside while keeping a clear view outside from inside — plus solar glare reduction.',
        fullDesc:
          'Commercial 70/30 perforated window film lets customers admire crisp full-bleed graphics outside while staff and clients see right through to the parking lot inside and enjoy cooler, glare-free natural light.',
        specs: ['70/30 micro-perforated film', 'Reduces afternoon heat & glare', 'Keeps interior bright', 'Free U.S. Shipping'],
        deliverables: [
          'Custom full-window layout for salons, spas, cafes or restaurants',
          'Printed on commercial-grade UV perforated vinyl',
          'Precision cut to your exact glass panel measurements',
          'Free nationwide shipping in protective rigid tubes',
        ],
        bestFor: 'Sun-facing glass storefronts for nail salons, restaurants, cafes & clinics.',
        turnaround: 'Design 2–3 days · Print & Free Ship 5–7 business days',
      },
      {
        id: 'wd-diecut-door-hours',
        category: 'window-decal',
        filterKey: 'die-cut',
        image: '/assets/design-print/window-decal-die-cut-door.webp',
        gallery: [
          '/assets/design-print/window-decal-die-cut-door.webp',
          '/assets/design-print/wd-storefront-oakgrove.webp',
          '/assets/design-print/wd-storefront-mkblue.webp',
          '/assets/design-print/window-decal-gold-storefront.webp',
        ],
        badge: 'Most Popular',
        deliveryTag: 'Printed · Free US Ship',
        deliveryType: 'freeship',
        kicker: 'Die-Cut Vinyl Lettering',
        name: 'Front Door Decal: Logo, Hours & QR Code',
        shortDesc: 'Precision contour-cut lettering with zero background — includes business hours, phone, socials & booking QR.',
        fullDesc:
          'Clean, timeless die-cut vinyl lettering that leaves your entrance door crystal clear. Includes your logo, business hours, phone number, website, social handles, and a scannable QR code for after-hours bookings.',
        specs: ['Zero-background cut vinyl', 'Up to 5-year outdoor rating', 'White, Gold, Silver or Black', 'Free U.S. Shipping'],
        deliverables: [
          'Balanced door layout custom-proportioned to your entrance glass',
          'Precision die-cut commercial vinyl pre-masked with transfer tape',
          'Scannable QR code for online booking, menu, or Google reviews',
          'Free shipping anywhere in the United States',
        ],
        bestFor: 'Entrance doors for nail salons, spas, restaurants, barbershops & offices.',
        turnaround: 'Design 1–2 days · Cut & Free Ship 4–6 business days',
      },

      // READY-TO-PRINT DESIGN PRODUCTS
      {
        id: 'rtp-business-card-qr',
        category: 'ready-to-print',
        filterKey: 'card',
        image: '/assets/design-print/design-bcard-american.webp',
        gallery: [
          '/assets/design-print/design-bcard-american.webp',
          '/assets/design-print/design-bcard-bellagio.webp',
          '/assets/design-print/design-bcard-barebuff.webp',
          '/assets/design-print/design-bcard-hair.webp',
          '/assets/design-print/design-bcard-market.webp',
        ],
        badge: 'Best Seller',
        deliveryTag: 'Ready-to-Print File',
        deliveryType: 'ready-print',
        kicker: 'Business Card & Appointment Card',
        name: 'Business Card & Appointment Card Design',
        shortDesc: 'U.S. standard 3.5×2" double-sided cards with appointment reminders, service list & QR booking/review codes.',
        fullDesc:
          'Browse 5 real client designs spanning nail salons, hair studios, and local markets. Sleek front branding paired with a practical back side for next-visit appointment lines, hours, or a scannable QR booking link.',
        specs: ['U.S. Standard 3.5 × 2 in', 'Double-sided custom layout', 'Vector QR code included', 'CMYK 300DPI Press PDF'],
        deliverables: [
          'Custom double-sided Business Card or Appointment Card design',
          'Clean vector QR code linking to booking, website, or Google Maps',
          'Press-ready CMYK PDFs formatted for VistaPrint, MOO, or GotPrint',
        ],
        bestFor: 'Salon owners, nail artists, hair studios, restaurants & local U.S. businesses.',
        turnaround: 'First proof in 1–2 business days',
      },
      {
        id: 'rtp-gift-loyalty-card',
        category: 'ready-to-print',
        filterKey: 'gift-loyalty',
        image: '/assets/design-print/design-gift-signature.webp',
        gallery: [
          '/assets/design-print/design-gift-signature.webp',
          '/assets/design-print/design-voucher-vip.webp',
          '/assets/design-print/print-loyalty-gift-card-kit.webp',
        ],
        badge: 'Repeat Visits',
        deliveryTag: 'Ready-to-Print File',
        deliveryType: 'ready-print',
        kicker: 'Gift Card · Voucher · Loyalty Card',
        name: 'Gift Card, Voucher & Loyalty Card Design',
        shortDesc: 'Gift-worthy certificates for holidays, QR promo vouchers & loyalty stamp cards that bring clients back.',
        fullDesc:
          'Drive effortless holiday revenue and repeat bookings. Browse real Gift Certificate, 10% OFF QR Voucher, and Loyalty Card designs formatted for heavy cardstock or PVC plastic printing.',
        specs: ['Gift Certificate & QR Vouchers', 'Clean stamp/punch loyalty grid', 'Cardstock or PVC plastic specs', 'CMYK 300DPI Press PDF'],
        deliverables: [
          'Custom 2-sided Gift Card, Gift Certificate, Voucher or Loyalty Card artwork',
          'Press-ready CMYK PDFs matching U.S. standard card or PVC specs',
          'Promo mockup image ready to post on Facebook & Instagram',
        ],
        bestFor: 'Nail salons, spas, massage studios, hair salons, cafes & boba shops.',
        turnaround: 'First proof in 2 business days',
      },
      {
        id: 'rtp-service-menu',
        category: 'ready-to-print',
        filterKey: 'menu',
        image: '/assets/design-print/print-menu-card-clean.webp',
        gallery: [
          '/assets/design-print/print-menu-card-clean.webp',
          '/assets/design-print/print-flat-flyer-menu.webp',
          '/assets/design-print/print-trifold-brochure.webp',
        ],
        badge: 'Popular',
        deliveryTag: 'Ready-to-Print File',
        deliveryType: 'ready-print',
        kicker: 'Service Menu & Price List Design',
        name: 'Custom Service Menu & Price List Design',
        shortDesc: 'Strategic menu layouts built to spotlight high-margin packages — delivered as press-ready CMYK files for any format.',
        fullDesc:
          'We engineer menus around U.S. consumer behavior — clean visual hierarchy, crisp service descriptions, clear add-on pricing, and highlighted signature packages. Delivered as press-ready CMYK 300DPI PDF files so you can print in any size or style you prefer.',
        specs: ['CMYK 300DPI Press PDF', '0.125" U.S. Print Bleed', 'Sized to any menu format', 'Digital Mobile PDF Included'],
        deliverables: [
          'Custom menu layout matched to your services, pricing & brand aesthetic',
          'Press-ready PDF files (CMYK 300DPI with bleed & crop marks)',
          'Web-ready digital menu PDF for Facebook, Website & Google Maps',
          'Revisions included until every price and detail is perfect',
        ],
        bestFor: 'Nail salons, spas, restaurants, cafes & boba shops needing press-ready menu files.',
        turnaround: 'First proof in 2–4 business days',
      },
      {
        id: 'rtp-flyer-brochure',
        category: 'ready-to-print',
        filterKey: 'flyer',
        image: '/assets/design-print/print-trifold-brochure.webp',
        gallery: [
          '/assets/design-print/print-trifold-brochure.webp',
          '/assets/design-print/print-flat-flyer-menu.webp',
          '/assets/design-print/design-voucher-vip.webp',
        ],
        deliveryTag: 'Ready-to-Print File',
        deliveryType: 'ready-print',
        kicker: 'Flyer · Brochure · Coupon',
        name: 'Promo Flyer, Folded Brochure & Coupon Design',
        shortDesc: 'High-converting flyers, bi-fold/tri-fold brochures & QR coupons built for grand openings and seasonal promos.',
        fullDesc:
          'Engineered to grab attention in 3 seconds with exact U.S. folding and bleed tolerances for GotPrint, VistaPrint, or Staples. Clear headline offer, service highlights, and scannable QR call-to-action.',
        specs: ['1–2 sided flyer or folded brochure', '4×6", 5×7" or 8.5×11" standard', 'Conversion-first hierarchy', 'CMYK Ready-to-Print PDF'],
        deliverables: [
          'Custom Flyer, Coupon, or Bi-Fold/Tri-Fold Brochure layout',
          'Press-ready PDF (CMYK 300DPI + 0.125" bleed & fold guides)',
          'Matching social post graphic so online & print stay unified',
        ],
        bestFor: 'Grand openings, holiday promos, front-desk handouts & take-out bag inserts.',
        turnaround: 'First proof in 2 business days',
      },
      {
        id: 'rtp-banner-combo-kit',
        category: 'ready-to-print',
        filterKey: 'combo',
        image: '/assets/design-print/print-brand-promo-kit.webp',
        gallery: [
          '/assets/design-print/print-brand-promo-kit.webp',
          '/assets/design-print/design-bcard-bellagio.webp',
          '/assets/design-print/design-gift-signature.webp',
          '/assets/design-print/print-loyalty-gift-card-kit.webp',
        ],
        badge: 'Best Value',
        deliveryTag: 'Ready-to-Print File',
        deliveryType: 'ready-print',
        kicker: 'Banner · Poster · Brand Combo Kit',
        name: 'Banners, Posters & Complete Brand Print Kit',
        shortDesc: 'Large-format outdoor banners & standees, or a unified 4–5 piece Grand Opening kit (Menu + Card + Flyer + Gift Card + Banner).',
        fullDesc:
          'Whether you need a crisp large-format Grand Opening vinyl banner or a complete cohesive rebrand kit — every piece shares one luxury color palette, typography, and press-ready CMYK file delivery.',
        specs: ['Vector-sharp large format', '100% cohesive brand identity', 'Bundle savings vs single items', 'Organized press-ready folder'],
        deliverables: [
          'Custom Banner/Poster or unified multi-piece print suite tailored to your shop',
          'Organized Google Drive folder of press-ready CMYK 300DPI PDFs',
          'Matching social media graphics to announce your launch online',
        ],
        bestFor: 'New openings, seasonal promotions & full salon or restaurant rebrands.',
        turnaround: 'Banners 2 days · Complete kit 5–7 business days',
      },
    ],
  },
};

export function buildDesignPrintSchema(
  lang: Lang,
  mode: 'hub' | 'window-decal' | 'ready-to-print'
) {
  const copy = DESIGN_PRINT_DATA[lang];
  const baseUrl = 'https://easymarketingus.com';
  const homeUrl = lang === 'vi' ? `${baseUrl}/` : `${baseUrl}/en/`;
  const shopUrl = lang === 'vi' ? `${baseUrl}/design-print/` : `${baseUrl}/en/design-print/`;
  const pageUrl =
    mode === 'hub'
      ? shopUrl
      : mode === 'window-decal'
        ? `${shopUrl}window-decal/`
        : `${shopUrl}ready-to-print/`;

  const products =
    mode === 'hub'
      ? copy.products
      : copy.products.filter((p) => p.category === mode);

  const faqs =
    mode === 'window-decal'
      ? copy.decalFaqs
      : mode === 'ready-to-print'
        ? copy.printFaqs
        : copy.hubFaqs;

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: copy.breadcrumbs.home, item: homeUrl },
    { '@type': 'ListItem', position: 2, name: copy.breadcrumbs.shop, item: shopUrl },
  ];
  if (mode !== 'hub') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: mode === 'window-decal' ? copy.breadcrumbs.decal : copy.breadcrumbs.print,
      item: pageUrl,
    });
  }

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name:
        mode === 'hub'
          ? copy.hubMetaTitle
          : mode === 'window-decal'
            ? copy.decalMetaTitle
            : copy.printMetaTitle,
      description:
        mode === 'hub'
          ? copy.hubMetaDesc
          : mode === 'window-decal'
            ? copy.decalMetaDesc
            : copy.printMetaDesc,
      url: pageUrl,
      inLanguage: lang === 'vi' ? 'vi-VN' : 'en-US',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.shortDesc,
            image: `${baseUrl}${product.image}`,
            category: product.kicker,
            brand: {
              '@type': 'Brand',
              name: 'Easy Marketing',
            },
          },
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    },
  ];
}

