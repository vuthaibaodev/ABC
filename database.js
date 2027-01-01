(function (global) {
  'use strict';

  const STORAGE_KEY = 'tiem_moc_cu_db_v3';
  const STATE_KEY = 'tiem_moc_cu_ui_v3';

  const TABLE_ORDER = [
    'users',
    'categories',
    'products',
    'vouchers',
    'orders',
    'order_items',
    'reviews',
  ];

  const TABLE_SCHEMAS = {
    users: ['id', 'full_name', 'email', 'phone', 'role', 'shop_name', 'city', 'address', 'joined_at', 'status'],
    categories: ['id', 'name', 'slug', 'group_type', 'commission_pct', 'description'],
    products: ['id', 'sku', 'seller_id', 'category_id', 'name', 'slug', 'condition_type', 'condition_grade', 'price', 'original_price', 'stock', 'sold_count', 'rating_avg', 'review_count', 'material', 'origin', 'description', 'art_key', 'status', 'created_at'],
    vouchers: ['id', 'code', 'description', 'discount_type', 'discount_value', 'min_order', 'max_discount', 'used_count', 'usage_limit', 'active', 'expires_at'],
    orders: ['id', 'order_code', 'customer_id', 'subtotal', 'discount_amount', 'shipping_fee', 'total_amount', 'voucher_code', 'payment_method', 'shipping_address', 'recipient_name', 'recipient_phone', 'status', 'note', 'created_at', 'updated_at'],
    order_items: ['id', 'order_id', 'product_id', 'seller_id', 'product_name', 'condition_type', 'qty', 'unit_price', 'line_total'],
    reviews: ['id', 'product_id', 'customer_id', 'order_id', 'rating', 'comment', 'seller_reply', 'created_at'],
  };

  const DDL_SCHEMA = `CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  role TEXT NOT NULL,
  shop_name TEXT,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  joined_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  group_type TEXT NOT NULL,
  commission_pct REAL NOT NULL DEFAULT 5.0,
  description TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  seller_id INTEGER NOT NULL REFERENCES users(id),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  condition_type TEXT NOT NULL,
  condition_grade TEXT NOT NULL,
  price INTEGER NOT NULL,
  original_price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  sold_count INTEGER NOT NULL DEFAULT 0,
  rating_avg REAL NOT NULL DEFAULT 5.0,
  review_count INTEGER NOT NULL DEFAULT 0,
  material TEXT,
  origin TEXT,
  description TEXT,
  art_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);

CREATE TABLE vouchers (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  discount_type TEXT NOT NULL,
  discount_value REAL NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  max_discount INTEGER NOT NULL DEFAULT 0,
  used_count INTEGER NOT NULL DEFAULT 0,
  usage_limit INTEGER NOT NULL DEFAULT 100,
  active INTEGER NOT NULL DEFAULT 1,
  expires_at TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES users(id),
  subtotal INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  shipping_fee INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL,
  voucher_code TEXT REFERENCES vouchers(code),
  payment_method TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  seller_id INTEGER NOT NULL REFERENCES users(id),
  product_name TEXT NOT NULL,
  condition_type TEXT NOT NULL,
  qty INTEGER NOT NULL,
  unit_price INTEGER NOT NULL,
  line_total INTEGER NOT NULL
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  customer_id INTEGER NOT NULL REFERENCES users(id),
  order_id INTEGER REFERENCES orders(id),
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  seller_reply TEXT,
  created_at TEXT NOT NULL
);`;

  const SEED_DATA = {
    users: [
      { id: 1, full_name: "Nguyễn Minh Quân", email: "ceo@tiemmocvacu.vn", phone: "0901000001", role: "admin", shop_name: "Ban Điều Hành Tiệm Mộc & Cũ", city: "Hà Nội", address: "18 Tràng Tiền, Hoàn Kiếm, Hà Nội", joined_at: "2025-01-10", status: "active" },
      { id: 2, full_name: "Trần Thảo Vy", email: "gommay@tiemmocvacu.vn", phone: "0912345602", role: "seller", shop_name: "Gốm Mây Atelier", city: "TP. HCM", address: "42 Xuân Thủy, Thủ Đức, TP. HCM", joined_at: "2025-03-14", status: "active" },
      { id: 3, full_name: "Lê Hoàng Nam", email: "mocxua@tiemmocvacu.vn", phone: "0912345603", role: "seller", shop_name: "Xưởng Mộc & Đồ Xưa", city: "Hội An", address: "119 Trần Phú, Hội An, Quảng Nam", joined_at: "2025-04-22", status: "active" },
      { id: 4, full_name: "Phạm Lan Chi", email: "chivintage@tiemmocvacu.vn", phone: "0912345604", role: "seller", shop_name: "Chi Vintage & Vinyl", city: "Đà Lạt", address: "25 Trương Công Định, Đà Lạt", joined_at: "2025-06-05", status: "active" },
      { id: 5, full_name: "Đặng Hải Yến", email: "haiyen@gmail.com", phone: "0988112233", role: "customer", shop_name: null, city: "Hà Nội", address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", joined_at: "2025-09-12", status: "active" },
      { id: 6, full_name: "Bùi Đức Anh", email: "ducanh.bui@gmail.com", phone: "0977445566", role: "customer", shop_name: null, city: "TP. HCM", address: "88 Nguyễn Huệ, Quận 1, TP. HCM", joined_at: "2025-11-01", status: "active" },
      { id: 7, full_name: "Vũ Khánh Linh", email: "khanhlinh.v@gmail.com", phone: "0966778899", role: "customer", shop_name: null, city: "Đà Nẵng", address: "15 Bạch Đằng, Hải Châu, Đà Nẵng", joined_at: "2026-02-18", status: "active" },
      { id: 8, full_name: "Ngô Gia Bảo", email: "giabao.ngo@gmail.com", phone: "0933554422", role: "customer", shop_name: null, city: "Hải Phòng", address: "64 Lạch Tray, Ngô Quyền, Hải Phòng", joined_at: "2026-07-09", status: "active" },
    ],
    categories: [
      { id: 1, name: "Gốm & Thủ công", slug: "gom-thu-cong", group_type: "Handmade", commission_pct: 5.0, description: "Ly tách, bình hoa và đồ gốm nung thủ công số lượng giới hạn." },
      { id: 2, name: "Thời trang 2Hand", slug: "thoi-trang-2hand", group_type: "2Hand", commission_pct: 6.0, description: "Áo khoác denim, blazer, len vintage tuyển chọn độ mới 90-98%." },
      { id: 3, name: "Đồ gỗ & Decor", slug: "do-go-decor", group_type: "Mixed", commission_pct: 5.0, description: "Đèn ngủ, khay trà, kệ gỗ sồi thủ công và đồ trang trí xưa." },
      { id: 4, name: "Túi & Phụ kiện", slug: "tui-phu-kien", group_type: "Mixed", commission_pct: 5.5, description: "Túi tote vải lanh thêu tay, ví da thật khâu sáp và phụ kiện." },
      { id: 5, name: "Sách & Vinyl", slug: "sach-vinyl", group_type: "2Hand", commission_pct: 4.5, description: "Đĩa than cổ điển, máy ảnh film và ấn phẩm sách cũ sưu tầm." },
    ],
    products: [
      { id: 1, sku: "GM-001", seller_id: 2, category_id: 1, name: "Bình Hoa Gốm Men Tro Mộc", slug: "binh-hoa-gom-men-tro-moc", condition_type: "Handmade", condition_grade: "Mới 100%", price: 420000, original_price: 490000, stock: 14, sold_count: 32, material: "Đất sét Bát Tràng, men tro tự nhiên", origin: "Thủ Đức, TP. HCM", description: "Bình hoa dáng bầu nung ở nhiệt độ 1250°C, lớp men tro hỏa biến độc bản, phù hợp cắm cành khô hoặc hoa tươi tối giản.", art_key: "vase", status: "active", created_at: "2026-06-10", rating_avg: 4.5, review_count: 2 },
      { id: 2, sku: "GM-002", seller_id: 2, category_id: 1, name: "Bộ Đôi Ly Espresso Gốm Đá", slug: "bo-doi-ly-espresso-gom-da", condition_type: "Handmade", condition_grade: "Mới 100%", price: 340000, original_price: 390000, stock: 9, sold_count: 28, material: "Gốm stoneware chịu nhiệt", origin: "Thủ Đức, TP. HCM", description: "Cặp ly 110ml giữ nhiệt tốt, vân chấm khoáng tự nhiên, miệng ly bo tròn dễ chịu khi thưởng thức cà phê sáng.", art_key: "mug", status: "active", created_at: "2026-06-18", rating_avg: 5.0, review_count: 2 },
      { id: 3, sku: "CV-001", seller_id: 4, category_id: 2, name: "Áo Khoác Denim Vintage Nhật", slug: "ao-khoac-denim-vintage-nhat", condition_type: "2Hand", condition_grade: "96% Like New", price: 560000, original_price: 980000, stock: 3, sold_count: 19, material: "Cotton denim 13oz washed", origin: "Nhật Bản (tuyển Đà Lạt)", description: "Form boxy cổ điển thập niên 90, màu xanh chàm phai tự nhiên rất đều, nút đồng khắc chìm, đã giặt hấp khử khuẩn.", art_key: "denim", status: "active", created_at: "2026-07-02", rating_avg: 5.0, review_count: 1 },
      { id: 4, sku: "MX-001", seller_id: 3, category_id: 3, name: "Đèn Bàn Gỗ Óc Chó Tối Giản", slug: "den-ban-go-oc-cho-toi-gian", condition_type: "Handmade", condition_grade: "Mới 100%", price: 680000, original_price: 790000, stock: 7, sold_count: 21, material: "Gỗ óc chó, chao vải linen", origin: "Hội An", description: "Ánh sáng vàng ấm 2700K dịu mắt cho góc đọc sách và làm việc. Công tắc đồng nguyên khối gia công tay tại xưởng.", art_key: "lamp", status: "active", created_at: "2026-07-12", rating_avg: 5.0, review_count: 1 },
      { id: 5, sku: "GM-003", seller_id: 2, category_id: 4, name: "Túi Tote Vải Lanh Thêu Hoa Cúc", slug: "tui-tote-vai-lanh-theu-hoa-cuc", condition_type: "Handmade", condition_grade: "Mới 100%", price: 245000, original_price: 290000, stock: 22, sold_count: 46, material: "Vải linen thô dày, chỉ DMC", origin: "Thủ Đức, TP. HCM", description: "Họa tiết hoa cúc thêu tay tỉ mỉ, có ngăn phụ kéo khóa đựng ví và điện thoại, đựng vừa laptop 14 inch.", art_key: "tote", status: "active", created_at: "2026-07-20", rating_avg: 5.0, review_count: 1 },
      { id: 6, sku: "MX-002", seller_id: 3, category_id: 4, name: "Ví Da Bò Sáp Khâu Tay Thủ Công", slug: "vi-da-bo-sap-khau-tay", condition_type: "Handmade", condition_grade: "Mới 100%", price: 390000, original_price: 460000, stock: 11, sold_count: 25, material: "Da bò pull-up, chỉ sáp 0.6mm", origin: "Hội An", description: "Thiết kế gập đôi mỏng gọn gồm 6 khe thẻ và 2 ngăn tiền mặt. Càng sử dụng bề mặt da càng lên màu patina bóng đẹp.", art_key: "wallet", status: "active", created_at: "2026-07-25", rating_avg: 5.0, review_count: 1 },
      { id: 7, sku: "CV-002", seller_id: 4, category_id: 5, name: "Đĩa Than City Pop Retro 1984", slug: "dia-than-city-pop-retro-1984", condition_type: "2Hand", condition_grade: "93% VG+", price: 480000, original_price: 650000, stock: 2, sold_count: 14, material: "Vinyl LP 12 inch 33rpm", origin: "Nhật Bản", description: "Bản ép cổ điển nghe mượt không vấp kim, bìa cứng kèm obi gốc đầy đủ. Đã vệ sinh siêu âm trước khi gửi.", art_key: "vinyl", status: "active", created_at: "2026-08-03", rating_avg: 4.0, review_count: 1 },
      { id: 8, sku: "CV-003", seller_id: 4, category_id: 5, name: "Máy Ảnh Film Cơ Cổ Điển 35mm", slug: "may-anh-film-co-dien-35mm", condition_type: "2Hand", condition_grade: "92% Good+", price: 1850000, original_price: 2400000, stock: 2, sold_count: 8, material: "Hợp kim nhôm, bọc da cổ", origin: "Đức / Nhật", description: "Cơ tốc hoạt động chính xác, đo sáng nhạy, ống kính 50mm f/1.8 trong veo không mốc rễ tre. Tặng kèm dây đeo vải.", art_key: "camera", status: "active", created_at: "2026-08-11", rating_avg: 5.0, review_count: 1 },
      { id: 9, sku: "MX-003", seller_id: 3, category_id: 3, name: "Khay Trà Gỗ Trắc Cũ Nghệ Nhân", slug: "khay-tra-go-trac-cu-nghe-nhan", condition_type: "2Hand", condition_grade: "95% Sưu tầm", price: 520000, original_price: 750000, stock: 4, sold_count: 12, material: "Gỗ trắc nguyên khối phủ dầu trẩu", origin: "Huế / Hội An", description: "Vân gỗ tự nhiên sắc nét, cạnh khay bo mềm dấu ấn thời gian, rất hợp bài trí bàn trà tĩnh lặng.", art_key: "tray", status: "active", created_at: "2026-08-19", rating_avg: 5.0, review_count: 1 },
      { id: 10, sku: "CV-004", seller_id: 4, category_id: 2, name: "Blazer Len Dạ Xám Cổ Điển", slug: "blazer-len-da-xam-co-dien", condition_type: "2Hand", condition_grade: "97% Like New", price: 620000, original_price: 1150000, stock: 3, sold_count: 16, material: "Len pha wool 65%, lót lụa", origin: "Châu Âu", description: "Phom vai suông dễ phối đồ thu đông, cúc sừng tự nhiên, lớp lót bên trong nguyên vẹn sạch sẽ.", art_key: "blazer", status: "active", created_at: "2026-09-04", rating_avg: 5.0, review_count: 1 },
      { id: 11, sku: "GM-004", seller_id: 2, category_id: 1, name: "Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm", slug: "bo-nen-thom-sap-dau-nanh-hu-gom", condition_type: "Handmade", condition_grade: "Mới 100%", price: 275000, original_price: 320000, stock: 18, sold_count: 37, material: "Sáp đậu nành, tinh dầu gỗ tuyết tùng", origin: "Thủ Đức, TP. HCM", description: "Hương gỗ ấm pha chút cam bergamot thư giãn, bấc gỗ lách tách nhẹ. Thời gian đốt liên tục ~40 giờ.", art_key: "candle", status: "active", created_at: "2026-09-15", rating_avg: 5.0, review_count: 1 },
      { id: 12, sku: "MX-004", seller_id: 3, category_id: 3, name: "Đồng Hồ Để Bàn Vỏ Đồng Xưa", slug: "dong-ho-de-ban-vo-dong-xua", condition_type: "2Hand", condition_grade: "94% Nguyên bản", price: 740000, original_price: 980000, stock: 2, sold_count: 9, material: "Đồng thau, mặt kính cong", origin: "Nhật Bản", description: "Máy kim trôi êm ái chạy pin AA, lớp patina đồng vintage sang trọng cho kệ sách hoặc bàn làm việc CEO.", art_key: "clock", status: "active", created_at: "2026-10-01", rating_avg: 5.0, review_count: 1 },
    ],
    vouchers: [
      { id: 1, code: "MOC10", description: "Giảm 10% tối đa 80.000đ cho đơn từ 300.000đ", discount_type: "percent", discount_value: 10, min_order: 300000, max_discount: 80000, used_count: 5, usage_limit: 100, active: 1, expires_at: "2027-06-30" },
      { id: 2, code: "NEW50", description: "Giảm 50.000đ chào bạn mới đơn từ 250.000đ", discount_type: "fixed", discount_value: 50000, min_order: 250000, max_discount: 50000, used_count: 4, usage_limit: 80, active: 1, expires_at: "2027-05-31" },
      { id: 3, code: "FREESHIP", description: "Miễn phí vận chuyển 30.000đ cho đơn từ 200.000đ", discount_type: "shipping", discount_value: 30000, min_order: 200000, max_discount: 30000, used_count: 3, usage_limit: 150, active: 1, expires_at: "2027-12-31" },
      { id: 4, code: "TET2027", description: "Ưu đãi Tết 2027 giảm 15% tối đa 150.000đ từ 600.000đ", discount_type: "percent", discount_value: 15, min_order: 600000, max_discount: 150000, used_count: 2, usage_limit: 50, active: 1, expires_at: "2027-02-28" },
    ],
    orders: [
      { id: 1, order_code: "TMC-260801", customer_id: 5, subtotal: 665000, discount_amount: 66500, shipping_fee: 30000, total_amount: 628500, voucher_code: "MOC10", payment_method: "COD", shipping_address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", recipient_name: "Đặng Hải Yến", recipient_phone: "0988112233", status: "completed", note: "Giao giờ hành chính", created_at: "2026-08-05 10:12:00", updated_at: "2026-08-05 10:12:00" },
      { id: 2, order_code: "TMC-260802", customer_id: 6, subtotal: 1040000, discount_amount: 50000, shipping_fee: 0, total_amount: 990000, voucher_code: "NEW50", payment_method: "Chuyển khoản QR", shipping_address: "88 Nguyễn Huệ, Quận 1, TP. HCM", recipient_name: "Bùi Đức Anh", recipient_phone: "0977445566", status: "completed", note: "", created_at: "2026-08-14 15:40:00", updated_at: "2026-08-14 15:40:00" },
      { id: 3, order_code: "TMC-260803", customer_id: 7, subtotal: 680000, discount_amount: 0, shipping_fee: 30000, total_amount: 710000, voucher_code: null, payment_method: "Ví MoMo", shipping_address: "15 Bạch Đằng, Hải Châu, Đà Nẵng", recipient_name: "Vũ Khánh Linh", recipient_phone: "0966778899", status: "completed", note: "Gói quà giúp mình", created_at: "2026-08-24 20:05:00", updated_at: "2026-08-24 20:05:00" },
      { id: 4, order_code: "TMC-260901", customer_id: 5, subtotal: 890000, discount_amount: 30000, shipping_fee: 30000, total_amount: 890000, voucher_code: "FREESHIP", payment_method: "Chuyển khoản QR", shipping_address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", recipient_name: "Đặng Hải Yến", recipient_phone: "0988112233", status: "completed", note: "", created_at: "2026-09-04 09:20:00", updated_at: "2026-09-04 09:20:00" },
      { id: 5, order_code: "TMC-260902", customer_id: 8, subtotal: 635000, discount_amount: 50000, shipping_fee: 30000, total_amount: 615000, voucher_code: "NEW50", payment_method: "COD", shipping_address: "64 Lạch Tray, Ngô Quyền, Hải Phòng", recipient_name: "Ngô Gia Bảo", recipient_phone: "0933554422", status: "completed", note: "", created_at: "2026-09-16 14:15:00", updated_at: "2026-09-16 14:15:00" },
      { id: 6, order_code: "TMC-260903", customer_id: 6, subtotal: 520000, discount_amount: 0, shipping_fee: 30000, total_amount: 550000, voucher_code: null, payment_method: "Chuyển khoản QR", shipping_address: "88 Nguyễn Huệ, Quận 1, TP. HCM", recipient_name: "Bùi Đức Anh", recipient_phone: "0977445566", status: "cancelled", note: "Đổi ý sang mẫu khác", created_at: "2026-09-25 18:30:00", updated_at: "2026-09-25 18:30:00" },
      { id: 7, order_code: "TMC-261001", customer_id: 5, subtotal: 1850000, discount_amount: 80000, shipping_fee: 0, total_amount: 1770000, voucher_code: "MOC10", payment_method: "Chuyển khoản QR", shipping_address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", recipient_name: "Đặng Hải Yến", recipient_phone: "0988112233", status: "completed", note: "Đóng chống sốc kỹ", created_at: "2026-10-08 11:05:00", updated_at: "2026-10-08 11:05:00" },
      { id: 8, order_code: "TMC-261002", customer_id: 7, subtotal: 865000, discount_amount: 50000, shipping_fee: 30000, total_amount: 845000, voucher_code: "NEW50", payment_method: "Ví MoMo", shipping_address: "15 Bạch Đằng, Hải Châu, Đà Nẵng", recipient_name: "Vũ Khánh Linh", recipient_phone: "0966778899", status: "completed", note: "", created_at: "2026-10-19 16:50:00", updated_at: "2026-10-19 16:50:00" },
      { id: 9, order_code: "TMC-261003", customer_id: 8, subtotal: 840000, discount_amount: 30000, shipping_fee: 30000, total_amount: 840000, voucher_code: "FREESHIP", payment_method: "COD", shipping_address: "64 Lạch Tray, Ngô Quyền, Hải Phòng", recipient_name: "Ngô Gia Bảo", recipient_phone: "0933554422", status: "completed", note: "", created_at: "2026-10-28 08:45:00", updated_at: "2026-10-28 08:45:00" },
      { id: 10, order_code: "TMC-261101", customer_id: 5, subtotal: 955000, discount_amount: 80000, shipping_fee: 0, total_amount: 875000, voucher_code: "MOC10", payment_method: "Chuyển khoản QR", shipping_address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", recipient_name: "Đặng Hải Yến", recipient_phone: "0988112233", status: "completed", note: "", created_at: "2026-11-06 13:22:00", updated_at: "2026-11-06 13:22:00" },
      { id: 11, order_code: "TMC-261102", customer_id: 6, subtotal: 1130000, discount_amount: 150000, shipping_fee: 0, total_amount: 980000, voucher_code: "TET2027", payment_method: "Chuyển khoản QR", shipping_address: "88 Nguyễn Huệ, Quận 1, TP. HCM", recipient_name: "Bùi Đức Anh", recipient_phone: "0977445566", status: "completed", note: "Xuất hóa đơn VAT giúp", created_at: "2026-11-18 19:10:00", updated_at: "2026-11-18 19:10:00" },
      { id: 12, order_code: "TMC-261103", customer_id: 7, subtotal: 820000, discount_amount: 80000, shipping_fee: 30000, total_amount: 770000, voucher_code: "MOC10", payment_method: "Ví MoMo", shipping_address: "15 Bạch Đằng, Hải Châu, Đà Nẵng", recipient_name: "Vũ Khánh Linh", recipient_phone: "0966778899", status: "completed", note: "", created_at: "2026-11-27 10:00:00", updated_at: "2026-11-27 10:00:00" },
      { id: 13, order_code: "TMC-261201", customer_id: 5, subtotal: 895000, discount_amount: 134250, shipping_fee: 30000, total_amount: 790750, voucher_code: "TET2027", payment_method: "Chuyển khoản QR", shipping_address: "24 Nguyễn Chí Thanh, Đống Đa, Hà Nội", recipient_name: "Đặng Hải Yến", recipient_phone: "0988112233", status: "shipping", note: "Gọi trước khi giao", created_at: "2026-12-12 14:35:00", updated_at: "2026-12-12 14:35:00" },
      { id: 14, order_code: "TMC-261202", customer_id: 8, subtotal: 560000, discount_amount: 50000, shipping_fee: 30000, total_amount: 540000, voucher_code: "NEW50", payment_method: "COD", shipping_address: "64 Lạch Tray, Ngô Quyền, Hải Phòng", recipient_name: "Ngô Gia Bảo", recipient_phone: "0933554422", status: "packing", note: "", created_at: "2026-12-20 17:18:00", updated_at: "2026-12-20 17:18:00" },
      { id: 15, order_code: "TMC-261203", customer_id: 6, subtotal: 940000, discount_amount: 80000, shipping_fee: 0, total_amount: 860000, voucher_code: "MOC10", payment_method: "Chuyển khoản QR", shipping_address: "88 Nguyễn Huệ, Quận 1, TP. HCM", recipient_name: "Bùi Đức Anh", recipient_phone: "0977445566", status: "pending", note: "Bọc xốp kỹ giúp mình", created_at: "2026-12-28 21:04:00", updated_at: "2026-12-28 21:04:00" },
      { id: 16, order_code: "TMC-270101", customer_id: 7, subtotal: 665000, discount_amount: 30000, shipping_fee: 30000, total_amount: 665000, voucher_code: "FREESHIP", payment_method: "Ví MoMo", shipping_address: "15 Bạch Đằng, Hải Châu, Đà Nẵng", recipient_name: "Vũ Khánh Linh", recipient_phone: "0966778899", status: "pending", note: "Đơn đầu năm mới", created_at: "2027-01-01 09:15:00", updated_at: "2027-01-01 09:15:00" },
    ],
    order_items: [
      { id: 1, order_id: 1, product_id: 1, seller_id: 2, product_name: "Bình Hoa Gốm Men Tro Mộc", condition_type: "Handmade", qty: 1, unit_price: 420000, line_total: 420000 },
      { id: 2, order_id: 1, product_id: 5, seller_id: 2, product_name: "Túi Tote Vải Lanh Thêu Hoa Cúc", condition_type: "Handmade", qty: 1, unit_price: 245000, line_total: 245000 },
      { id: 3, order_id: 2, product_id: 3, seller_id: 4, product_name: "Áo Khoác Denim Vintage Nhật", condition_type: "2Hand", qty: 1, unit_price: 560000, line_total: 560000 },
      { id: 4, order_id: 2, product_id: 7, seller_id: 4, product_name: "Đĩa Than City Pop Retro 1984", condition_type: "2Hand", qty: 1, unit_price: 480000, line_total: 480000 },
      { id: 5, order_id: 3, product_id: 4, seller_id: 3, product_name: "Đèn Bàn Gỗ Óc Chó Tối Giản", condition_type: "Handmade", qty: 1, unit_price: 680000, line_total: 680000 },
      { id: 6, order_id: 4, product_id: 2, seller_id: 2, product_name: "Bộ Đôi Ly Espresso Gốm Đá", condition_type: "Handmade", qty: 1, unit_price: 340000, line_total: 340000 },
      { id: 7, order_id: 4, product_id: 11, seller_id: 2, product_name: "Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm", condition_type: "Handmade", qty: 2, unit_price: 275000, line_total: 550000 },
      { id: 8, order_id: 5, product_id: 6, seller_id: 3, product_name: "Ví Da Bò Sáp Khâu Tay Thủ Công", condition_type: "Handmade", qty: 1, unit_price: 390000, line_total: 390000 },
      { id: 9, order_id: 5, product_id: 5, seller_id: 2, product_name: "Túi Tote Vải Lanh Thêu Hoa Cúc", condition_type: "Handmade", qty: 1, unit_price: 245000, line_total: 245000 },
      { id: 10, order_id: 6, product_id: 9, seller_id: 3, product_name: "Khay Trà Gỗ Trắc Cũ Nghệ Nhân", condition_type: "2Hand", qty: 1, unit_price: 520000, line_total: 520000 },
      { id: 11, order_id: 7, product_id: 8, seller_id: 4, product_name: "Máy Ảnh Film Cơ Cổ Điển 35mm", condition_type: "2Hand", qty: 1, unit_price: 1850000, line_total: 1850000 },
      { id: 12, order_id: 8, product_id: 10, seller_id: 4, product_name: "Blazer Len Dạ Xám Cổ Điển", condition_type: "2Hand", qty: 1, unit_price: 620000, line_total: 620000 },
      { id: 13, order_id: 8, product_id: 5, seller_id: 2, product_name: "Túi Tote Vải Lanh Thêu Hoa Cúc", condition_type: "Handmade", qty: 1, unit_price: 245000, line_total: 245000 },
      { id: 14, order_id: 9, product_id: 1, seller_id: 2, product_name: "Bình Hoa Gốm Men Tro Mộc", condition_type: "Handmade", qty: 2, unit_price: 420000, line_total: 840000 },
      { id: 15, order_id: 10, product_id: 4, seller_id: 3, product_name: "Đèn Bàn Gỗ Óc Chó Tối Giản", condition_type: "Handmade", qty: 1, unit_price: 680000, line_total: 680000 },
      { id: 16, order_id: 10, product_id: 11, seller_id: 2, product_name: "Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm", condition_type: "Handmade", qty: 1, unit_price: 275000, line_total: 275000 },
      { id: 17, order_id: 11, product_id: 12, seller_id: 3, product_name: "Đồng Hồ Để Bàn Vỏ Đồng Xưa", condition_type: "2Hand", qty: 1, unit_price: 740000, line_total: 740000 },
      { id: 18, order_id: 11, product_id: 6, seller_id: 3, product_name: "Ví Da Bò Sáp Khâu Tay Thủ Công", condition_type: "Handmade", qty: 1, unit_price: 390000, line_total: 390000 },
      { id: 19, order_id: 12, product_id: 2, seller_id: 2, product_name: "Bộ Đôi Ly Espresso Gốm Đá", condition_type: "Handmade", qty: 1, unit_price: 340000, line_total: 340000 },
      { id: 20, order_id: 12, product_id: 7, seller_id: 4, product_name: "Đĩa Than City Pop Retro 1984", condition_type: "2Hand", qty: 1, unit_price: 480000, line_total: 480000 },
      { id: 21, order_id: 13, product_id: 10, seller_id: 4, product_name: "Blazer Len Dạ Xám Cổ Điển", condition_type: "2Hand", qty: 1, unit_price: 620000, line_total: 620000 },
      { id: 22, order_id: 13, product_id: 11, seller_id: 2, product_name: "Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm", condition_type: "Handmade", qty: 1, unit_price: 275000, line_total: 275000 },
      { id: 23, order_id: 14, product_id: 3, seller_id: 4, product_name: "Áo Khoác Denim Vintage Nhật", condition_type: "2Hand", qty: 1, unit_price: 560000, line_total: 560000 },
      { id: 24, order_id: 15, product_id: 1, seller_id: 2, product_name: "Bình Hoa Gốm Men Tro Mộc", condition_type: "Handmade", qty: 1, unit_price: 420000, line_total: 420000 },
      { id: 25, order_id: 15, product_id: 9, seller_id: 3, product_name: "Khay Trà Gỗ Trắc Cũ Nghệ Nhân", condition_type: "2Hand", qty: 1, unit_price: 520000, line_total: 520000 },
      { id: 26, order_id: 16, product_id: 6, seller_id: 3, product_name: "Ví Da Bò Sáp Khâu Tay Thủ Công", condition_type: "Handmade", qty: 1, unit_price: 390000, line_total: 390000 },
      { id: 27, order_id: 16, product_id: 11, seller_id: 2, product_name: "Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm", condition_type: "Handmade", qty: 1, unit_price: 275000, line_total: 275000 },
    ],
    reviews: [
      { id: 1, product_id: 1, customer_id: 5, order_id: 1, rating: 5, comment: "Men tro lên màu mộc mạc cực đẹp, cầm nặng tay chắc chắn.", seller_reply: "Cảm ơn bạn Hải Yến đã ủng hộ Gốm Mây Atelier ạ!", created_at: "2026-08-09" },
      { id: 2, product_id: 5, customer_id: 5, order_id: 1, rating: 5, comment: "Vải lanh dày dặn, đường thêu sắc nét, đựng laptop rất ổn.", seller_reply: null, created_at: "2026-08-10" },
      { id: 3, product_id: 3, customer_id: 6, order_id: 2, rating: 5, comment: "Áo 2hand mà sạch thơm như mới, phom mặc lên rất chất.", seller_reply: "Shop cảm ơn Đức Anh nhiều, mong bạn ghé lại!", created_at: "2026-08-18" },
      { id: 4, product_id: 7, customer_id: 6, order_id: 2, rating: 4, comment: "Đĩa nghe êm, bìa góc hơi sờn nhẹ đúng chất đồ sưu tầm.", seller_reply: null, created_at: "2026-08-19" },
      { id: 5, product_id: 4, customer_id: 7, order_id: 3, rating: 5, comment: "Ánh đèn ấm dịu, đặt bàn làm việc nhìn gọn gàng hẳn.", seller_reply: "Chúc bạn có những giờ đọc sách thư thái nhé!", created_at: "2026-08-29" },
      { id: 6, product_id: 2, customer_id: 5, order_id: 4, rating: 5, comment: "Ly giữ nhiệt tốt, uống espresso buổi sáng đúng chuẩn.", seller_reply: null, created_at: "2026-09-08" },
      { id: 7, product_id: 11, customer_id: 5, order_id: 4, rating: 5, comment: "Mùi tuyết tùng dịu nhẹ không gắt, bấc gỗ nghe vui tai.", seller_reply: null, created_at: "2026-09-09" },
      { id: 8, product_id: 6, customer_id: 8, order_id: 5, rating: 5, comment: "Đường chỉ sáp rất đều, da bò thơm nhẹ.", seller_reply: "Cảm ơn Gia Bảo đã tin tưởng Xưởng Mộc!", created_at: "2026-09-20" },
      { id: 9, product_id: 8, customer_id: 5, order_id: 7, rating: 5, comment: "Shop đóng gói cực kỹ, máy đo sáng chuẩn, chụp cuộn đầu ưng ý.", seller_reply: "Chúc bạn săn được nhiều khung hình đẹp!", created_at: "2026-10-15" },
      { id: 10, product_id: 10, customer_id: 7, order_id: 8, rating: 5, comment: "Chất dạ xám dày đẹp, mặc khoác ngoài đi làm rất lịch sự.", seller_reply: null, created_at: "2026-10-23" },
      { id: 11, product_id: 1, customer_id: 8, order_id: 9, rating: 4, comment: "Bình đẹp, giao hàng hơi chậm 1 ngày do mưa.", seller_reply: "Shop xin lỗi vì giao trễ và đã gửi mã giảm cho đơn sau nhé!", created_at: "2026-11-02" },
      { id: 12, product_id: 12, customer_id: 6, order_id: 11, rating: 5, comment: "Đồng hồ chạy êm ru, để bàn làm việc nhìn rất CEO.", seller_reply: null, created_at: "2026-11-22" },
      { id: 13, product_id: 9, customer_id: 5, order_id: null, rating: 5, comment: "Gỗ trắc vân đẹp hiếm gặp, rất hợp không gian trà.", seller_reply: null, created_at: "2026-11-25" },
      { id: 14, product_id: 2, customer_id: 7, order_id: 12, rating: 5, comment: "Mua lần thứ hai cho bạn cùng phòng, vẫn ưng ý.", seller_reply: null, created_at: "2026-12-01" },
    ],
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (TABLE_ORDER.every((t) => Array.isArray(parsed[t]))) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('localStorage load failed, using seed data:', e);
    }
    const fresh = clone(SEED_DATA);
    saveDB(fresh);
    return fresh;
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  }

  function resetDB() {
    const fresh = clone(SEED_DATA);
    saveDB(fresh);
    return fresh;
  }

  function loadUIState() {
    const defaults = {
      role: 'customer',
      activeCustomerId: 5,
      activeSellerId: 2,
      cart: [],
      wishlist: [1, 3, 7],
      appliedVoucher: null,
    };
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        return Object.assign({}, defaults, JSON.parse(raw));
      }
    } catch (e) {
      console.warn('UI state load failed:', e);
    }
    return defaults;
  }

  function saveUIState(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('UI state save failed:', e);
    }
  }

  function nextId(table) {
    if (!table || table.length === 0) return 1;
    return Math.max(...table.map((r) => Number(r.id) || 0)) + 1;
  }

  function sqlLiteral(val) {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'number') return String(val);
    if (typeof val === 'boolean') return val ? '1' : '0';
    return "'" + String(val).replace(/'/g, "''") + "'";
  }

  function exportToSQL(db) {
    const lines = [
      DDL_SCHEMA,
      '',
    ];
    TABLE_ORDER.forEach((tbl) => {
      const rows = db[tbl] || [];
      const cols = TABLE_SCHEMAS[tbl];
      rows.forEach((row) => {
        const vals = cols.map((c) => sqlLiteral(row[c])).join(', ');
        lines.push(`INSERT INTO ${tbl} (${cols.join(', ')}) VALUES (${vals});`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function tableToCSV(rows, cols) {
    if (!rows || !rows.length) return (cols || []).join(',') + '\n';
    const keys = cols || Object.keys(rows[0]);
    const esc = (v) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  }

  global.TMC_DB = {
    STORAGE_KEY,
    STATE_KEY,
    TABLE_ORDER,
    TABLE_SCHEMAS,
    DDL_SCHEMA,
    SEED_DATA,
    loadDB,
    saveDB,
    resetDB,
    loadUIState,
    saveUIState,
    nextId,
    exportToSQL,
    tableToCSV,
  };
})(window);
