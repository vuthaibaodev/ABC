PRAGMA foreign_keys = ON;

DROP VIEW IF EXISTS v_seller_performance;
DROP VIEW IF EXISTS v_customer_ltv;
DROP VIEW IF EXISTS v_monthly_gmv;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS vouchers;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'seller', 'customer')),
  shop_name TEXT,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  joined_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked'))
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  group_type TEXT NOT NULL CHECK (group_type IN ('Handmade', '2Hand', 'Mixed')),
  commission_pct REAL NOT NULL DEFAULT 5.0,
  description TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  seller_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  condition_type TEXT NOT NULL CHECK (condition_type IN ('Handmade', '2Hand')),
  condition_grade TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  original_price INTEGER NOT NULL CHECK (original_price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sold_count INTEGER NOT NULL DEFAULT 0,
  rating_avg REAL NOT NULL DEFAULT 5.0,
  review_count INTEGER NOT NULL DEFAULT 0,
  material TEXT,
  origin TEXT,
  description TEXT,
  art_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (seller_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE vouchers (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed', 'shipping')),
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
  customer_id INTEGER NOT NULL,
  subtotal INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  shipping_fee INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL,
  voucher_code TEXT,
  payment_method TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'packing', 'shipping', 'completed', 'cancelled')),
  note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (voucher_code) REFERENCES vouchers(code)
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  seller_id INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  condition_type TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price INTEGER NOT NULL,
  line_total INTEGER NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  order_id INTEGER,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  seller_reply TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_seller ON products(seller_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_seller ON order_items(seller_id);
CREATE INDEX idx_reviews_product ON reviews(product_id);

INSERT INTO users (id, full_name, email, phone, role, shop_name, city, address, joined_at, status) VALUES
  (1, 'Nguyễn Minh Quân', 'ceo@tiemmocvacu.vn', '0901000001', 'admin', 'Ban Điều Hành Tiệm Mộc & Cũ', 'Hà Nội', '18 Tràng Tiền, Hoàn Kiếm, Hà Nội', '2025-01-10', 'active'),
  (2, 'Trần Thảo Vy', 'gommay@tiemmocvacu.vn', '0912345602', 'seller', 'Gốm Mây Atelier', 'TP. HCM', '42 Xuân Thủy, Thủ Đức, TP. HCM', '2025-03-14', 'active'),
  (3, 'Lê Hoàng Nam', 'mocxua@tiemmocvacu.vn', '0912345603', 'seller', 'Xưởng Mộc & Đồ Xưa', 'Hội An', '119 Trần Phú, Hội An, Quảng Nam', '2025-04-22', 'active'),
  (4, 'Phạm Lan Chi', 'chivintage@tiemmocvacu.vn', '0912345604', 'seller', 'Chi Vintage & Vinyl', 'Đà Lạt', '25 Trương Công Định, Đà Lạt', '2025-06-05', 'active'),
  (5, 'Đặng Hải Yến', 'haiyen@gmail.com', '0988112233', 'customer', NULL, 'Hà Nội', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', '2025-09-12', 'active'),
  (6, 'Bùi Đức Anh', 'ducanh.bui@gmail.com', '0977445566', 'customer', NULL, 'TP. HCM', '88 Nguyễn Huệ, Quận 1, TP. HCM', '2025-11-01', 'active'),
  (7, 'Vũ Khánh Linh', 'khanhlinh.v@gmail.com', '0966778899', 'customer', NULL, 'Đà Nẵng', '15 Bạch Đằng, Hải Châu, Đà Nẵng', '2026-02-18', 'active'),
  (8, 'Ngô Gia Bảo', 'giabao.ngo@gmail.com', '0933554422', 'customer', NULL, 'Hải Phòng', '64 Lạch Tray, Ngô Quyền, Hải Phòng', '2026-07-09', 'active');

INSERT INTO categories (id, name, slug, group_type, commission_pct, description) VALUES
  (1, 'Gốm & Thủ công', 'gom-thu-cong', 'Handmade', 5.0, 'Ly tách, bình hoa và đồ gốm nung thủ công số lượng giới hạn.'),
  (2, 'Thời trang 2Hand', 'thoi-trang-2hand', '2Hand', 6.0, 'Áo khoác denim, blazer, len vintage tuyển chọn độ mới 90-98%.'),
  (3, 'Đồ gỗ & Decor', 'do-go-decor', 'Mixed', 5.0, 'Đèn ngủ, khay trà, kệ gỗ sồi thủ công và đồ trang trí xưa.'),
  (4, 'Túi & Phụ kiện', 'tui-phu-kien', 'Mixed', 5.5, 'Túi tote vải lanh thêu tay, ví da thật khâu sáp và phụ kiện.'),
  (5, 'Sách & Vinyl', 'sach-vinyl', '2Hand', 4.5, 'Đĩa than cổ điển, máy ảnh film và ấn phẩm sách cũ sưu tầm.');

INSERT INTO products (id, sku, seller_id, category_id, name, slug, condition_type, condition_grade, price, original_price, stock, sold_count, rating_avg, review_count, material, origin, description, art_key, status, created_at) VALUES
  (1, 'GM-001', 2, 1, 'Bình Hoa Gốm Men Tro Mộc', 'binh-hoa-gom-men-tro-moc', 'Handmade', 'Mới 100%', 420000, 490000, 14, 32, 4.5, 2, 'Đất sét Bát Tràng, men tro tự nhiên', 'Thủ Đức, TP. HCM', 'Bình hoa dáng bầu nung ở nhiệt độ 1250°C, lớp men tro hỏa biến độc bản, phù hợp cắm cành khô hoặc hoa tươi tối giản.', 'vase', 'active', '2026-06-10'),
  (2, 'GM-002', 2, 1, 'Bộ Đôi Ly Espresso Gốm Đá', 'bo-doi-ly-espresso-gom-da', 'Handmade', 'Mới 100%', 340000, 390000, 9, 28, 5.0, 2, 'Gốm stoneware chịu nhiệt', 'Thủ Đức, TP. HCM', 'Cặp ly 110ml giữ nhiệt tốt, vân chấm khoáng tự nhiên, miệng ly bo tròn dễ chịu khi thưởng thức cà phê sáng.', 'mug', 'active', '2026-06-18'),
  (3, 'CV-001', 4, 2, 'Áo Khoác Denim Vintage Nhật', 'ao-khoac-denim-vintage-nhat', '2Hand', '96% Like New', 560000, 980000, 3, 19, 5.0, 1, 'Cotton denim 13oz washed', 'Nhật Bản (tuyển Đà Lạt)', 'Form boxy cổ điển thập niên 90, màu xanh chàm phai tự nhiên rất đều, nút đồng khắc chìm, đã giặt hấp khử khuẩn.', 'denim', 'active', '2026-07-02'),
  (4, 'MX-001', 3, 3, 'Đèn Bàn Gỗ Óc Chó Tối Giản', 'den-ban-go-oc-cho-toi-gian', 'Handmade', 'Mới 100%', 680000, 790000, 7, 21, 5.0, 1, 'Gỗ óc chó, chao vải linen', 'Hội An', 'Ánh sáng vàng ấm 2700K dịu mắt cho góc đọc sách và làm việc. Công tắc đồng nguyên khối gia công tay tại xưởng.', 'lamp', 'active', '2026-07-12'),
  (5, 'GM-003', 2, 4, 'Túi Tote Vải Lanh Thêu Hoa Cúc', 'tui-tote-vai-lanh-theu-hoa-cuc', 'Handmade', 'Mới 100%', 245000, 290000, 22, 46, 5.0, 1, 'Vải linen thô dày, chỉ DMC', 'Thủ Đức, TP. HCM', 'Họa tiết hoa cúc thêu tay tỉ mỉ, có ngăn phụ kéo khóa đựng ví và điện thoại, đựng vừa laptop 14 inch.', 'tote', 'active', '2026-07-20'),
  (6, 'MX-002', 3, 4, 'Ví Da Bò Sáp Khâu Tay Thủ Công', 'vi-da-bo-sap-khau-tay', 'Handmade', 'Mới 100%', 390000, 460000, 11, 25, 5.0, 1, 'Da bò pull-up, chỉ sáp 0.6mm', 'Hội An', 'Thiết kế gập đôi mỏng gọn gồm 6 khe thẻ và 2 ngăn tiền mặt. Càng sử dụng bề mặt da càng lên màu patina bóng đẹp.', 'wallet', 'active', '2026-07-25'),
  (7, 'CV-002', 4, 5, 'Đĩa Than City Pop Retro 1984', 'dia-than-city-pop-retro-1984', '2Hand', '93% VG+', 480000, 650000, 2, 14, 4.0, 1, 'Vinyl LP 12 inch 33rpm', 'Nhật Bản', 'Bản ép cổ điển nghe mượt không vấp kim, bìa cứng kèm obi gốc đầy đủ. Đã vệ sinh siêu âm trước khi gửi.', 'vinyl', 'active', '2026-08-03'),
  (8, 'CV-003', 4, 5, 'Máy Ảnh Film Cơ Cổ Điển 35mm', 'may-anh-film-co-dien-35mm', '2Hand', '92% Good+', 1850000, 2400000, 2, 8, 5.0, 1, 'Hợp kim nhôm, bọc da cổ', 'Đức / Nhật', 'Cơ tốc hoạt động chính xác, đo sáng nhạy, ống kính 50mm f/1.8 trong veo không mốc rễ tre. Tặng kèm dây đeo vải.', 'camera', 'active', '2026-08-11'),
  (9, 'MX-003', 3, 3, 'Khay Trà Gỗ Trắc Cũ Nghệ Nhân', 'khay-tra-go-trac-cu-nghe-nhan', '2Hand', '95% Sưu tầm', 520000, 750000, 4, 12, 5.0, 1, 'Gỗ trắc nguyên khối phủ dầu trẩu', 'Huế / Hội An', 'Vân gỗ tự nhiên sắc nét, cạnh khay bo mềm dấu ấn thời gian, rất hợp bài trí bàn trà tĩnh lặng.', 'tray', 'active', '2026-08-19'),
  (10, 'CV-004', 4, 2, 'Blazer Len Dạ Xám Cổ Điển', 'blazer-len-da-xam-co-dien', '2Hand', '97% Like New', 620000, 1150000, 3, 16, 5.0, 1, 'Len pha wool 65%, lót lụa', 'Châu Âu', 'Phom vai suông dễ phối đồ thu đông, cúc sừng tự nhiên, lớp lót bên trong nguyên vẹn sạch sẽ.', 'blazer', 'active', '2026-09-04'),
  (11, 'GM-004', 2, 1, 'Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm', 'bo-nen-thom-sap-dau-nanh-hu-gom', 'Handmade', 'Mới 100%', 275000, 320000, 18, 37, 5.0, 1, 'Sáp đậu nành, tinh dầu gỗ tuyết tùng', 'Thủ Đức, TP. HCM', 'Hương gỗ ấm pha chút cam bergamot thư giãn, bấc gỗ lách tách nhẹ. Thời gian đốt liên tục ~40 giờ.', 'candle', 'active', '2026-09-15'),
  (12, 'MX-004', 3, 3, 'Đồng Hồ Để Bàn Vỏ Đồng Xưa', 'dong-ho-de-ban-vo-dong-xua', '2Hand', '94% Nguyên bản', 740000, 980000, 2, 9, 5.0, 1, 'Đồng thau, mặt kính cong', 'Nhật Bản', 'Máy kim trôi êm ái chạy pin AA, lớp patina đồng vintage sang trọng cho kệ sách hoặc bàn làm việc CEO.', 'clock', 'active', '2026-10-01');

INSERT INTO vouchers (id, code, description, discount_type, discount_value, min_order, max_discount, used_count, usage_limit, active, expires_at) VALUES
  (1, 'MOC10', 'Giảm 10% tối đa 80.000đ cho đơn từ 300.000đ', 'percent', 10, 300000, 80000, 5, 100, 1, '2027-06-30'),
  (2, 'NEW50', 'Giảm 50.000đ chào bạn mới đơn từ 250.000đ', 'fixed', 50000, 250000, 50000, 4, 80, 1, '2027-05-31'),
  (3, 'FREESHIP', 'Miễn phí vận chuyển 30.000đ cho đơn từ 200.000đ', 'shipping', 30000, 200000, 30000, 3, 150, 1, '2027-12-31'),
  (4, 'TET2027', 'Ưu đãi Tết 2027 giảm 15% tối đa 150.000đ từ 600.000đ', 'percent', 15, 600000, 150000, 2, 50, 1, '2027-02-28');

INSERT INTO orders (id, order_code, customer_id, subtotal, discount_amount, shipping_fee, total_amount, voucher_code, payment_method, shipping_address, recipient_name, recipient_phone, status, note, created_at, updated_at) VALUES
  (1, 'TMC-260801', 5, 665000, 66500, 30000, 628500, 'MOC10', 'COD', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', 'Đặng Hải Yến', '0988112233', 'completed', 'Giao giờ hành chính', '2026-08-05 10:12:00', '2026-08-05 10:12:00'),
  (2, 'TMC-260802', 6, 1040000, 50000, 0, 990000, 'NEW50', 'Chuyển khoản QR', '88 Nguyễn Huệ, Quận 1, TP. HCM', 'Bùi Đức Anh', '0977445566', 'completed', '', '2026-08-14 15:40:00', '2026-08-14 15:40:00'),
  (3, 'TMC-260803', 7, 680000, 0, 30000, 710000, NULL, 'Ví MoMo', '15 Bạch Đằng, Hải Châu, Đà Nẵng', 'Vũ Khánh Linh', '0966778899', 'completed', 'Gói quà giúp mình', '2026-08-24 20:05:00', '2026-08-24 20:05:00'),
  (4, 'TMC-260901', 5, 890000, 30000, 30000, 890000, 'FREESHIP', 'Chuyển khoản QR', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', 'Đặng Hải Yến', '0988112233', 'completed', '', '2026-09-04 09:20:00', '2026-09-04 09:20:00'),
  (5, 'TMC-260902', 8, 635000, 50000, 30000, 615000, 'NEW50', 'COD', '64 Lạch Tray, Ngô Quyền, Hải Phòng', 'Ngô Gia Bảo', '0933554422', 'completed', '', '2026-09-16 14:15:00', '2026-09-16 14:15:00'),
  (6, 'TMC-260903', 6, 520000, 0, 30000, 550000, NULL, 'Chuyển khoản QR', '88 Nguyễn Huệ, Quận 1, TP. HCM', 'Bùi Đức Anh', '0977445566', 'cancelled', 'Đổi ý sang mẫu khác', '2026-09-25 18:30:00', '2026-09-25 18:30:00'),
  (7, 'TMC-261001', 5, 1850000, 80000, 0, 1770000, 'MOC10', 'Chuyển khoản QR', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', 'Đặng Hải Yến', '0988112233', 'completed', 'Đóng chống sốc kỹ', '2026-10-08 11:05:00', '2026-10-08 11:05:00'),
  (8, 'TMC-261002', 7, 865000, 50000, 30000, 845000, 'NEW50', 'Ví MoMo', '15 Bạch Đằng, Hải Châu, Đà Nẵng', 'Vũ Khánh Linh', '0966778899', 'completed', '', '2026-10-19 16:50:00', '2026-10-19 16:50:00'),
  (9, 'TMC-261003', 8, 840000, 30000, 30000, 840000, 'FREESHIP', 'COD', '64 Lạch Tray, Ngô Quyền, Hải Phòng', 'Ngô Gia Bảo', '0933554422', 'completed', '', '2026-10-28 08:45:00', '2026-10-28 08:45:00'),
  (10, 'TMC-261101', 5, 955000, 80000, 0, 875000, 'MOC10', 'Chuyển khoản QR', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', 'Đặng Hải Yến', '0988112233', 'completed', '', '2026-11-06 13:22:00', '2026-11-06 13:22:00'),
  (11, 'TMC-261102', 6, 1130000, 150000, 0, 980000, 'TET2027', 'Chuyển khoản QR', '88 Nguyễn Huệ, Quận 1, TP. HCM', 'Bùi Đức Anh', '0977445566', 'completed', 'Xuất hóa đơn VAT giúp', '2026-11-18 19:10:00', '2026-11-18 19:10:00'),
  (12, 'TMC-261103', 7, 820000, 80000, 30000, 770000, 'MOC10', 'Ví MoMo', '15 Bạch Đằng, Hải Châu, Đà Nẵng', 'Vũ Khánh Linh', '0966778899', 'completed', '', '2026-11-27 10:00:00', '2026-11-27 10:00:00'),
  (13, 'TMC-261201', 5, 895000, 134250, 30000, 790750, 'TET2027', 'Chuyển khoản QR', '24 Nguyễn Chí Thanh, Đống Đa, Hà Nội', 'Đặng Hải Yến', '0988112233', 'shipping', 'Gọi trước khi giao', '2026-12-12 14:35:00', '2026-12-12 14:35:00'),
  (14, 'TMC-261202', 8, 560000, 50000, 30000, 540000, 'NEW50', 'COD', '64 Lạch Tray, Ngô Quyền, Hải Phòng', 'Ngô Gia Bảo', '0933554422', 'packing', '', '2026-12-20 17:18:00', '2026-12-20 17:18:00'),
  (15, 'TMC-261203', 6, 940000, 80000, 0, 860000, 'MOC10', 'Chuyển khoản QR', '88 Nguyễn Huệ, Quận 1, TP. HCM', 'Bùi Đức Anh', '0977445566', 'pending', 'Bọc xốp kỹ giúp mình', '2026-12-28 21:04:00', '2026-12-28 21:04:00'),
  (16, 'TMC-270101', 7, 665000, 30000, 30000, 665000, 'FREESHIP', 'Ví MoMo', '15 Bạch Đằng, Hải Châu, Đà Nẵng', 'Vũ Khánh Linh', '0966778899', 'pending', 'Đơn đầu năm mới', '2027-01-01 09:15:00', '2027-01-01 09:15:00');

INSERT INTO order_items (id, order_id, product_id, seller_id, product_name, condition_type, qty, unit_price, line_total) VALUES
  (1, 1, 1, 2, 'Bình Hoa Gốm Men Tro Mộc', 'Handmade', 1, 420000, 420000),
  (2, 1, 5, 2, 'Túi Tote Vải Lanh Thêu Hoa Cúc', 'Handmade', 1, 245000, 245000),
  (3, 2, 3, 4, 'Áo Khoác Denim Vintage Nhật', '2Hand', 1, 560000, 560000),
  (4, 2, 7, 4, 'Đĩa Than City Pop Retro 1984', '2Hand', 1, 480000, 480000),
  (5, 3, 4, 3, 'Đèn Bàn Gỗ Óc Chó Tối Giản', 'Handmade', 1, 680000, 680000),
  (6, 4, 2, 2, 'Bộ Đôi Ly Espresso Gốm Đá', 'Handmade', 1, 340000, 340000),
  (7, 4, 11, 2, 'Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm', 'Handmade', 2, 275000, 550000),
  (8, 5, 6, 3, 'Ví Da Bò Sáp Khâu Tay Thủ Công', 'Handmade', 1, 390000, 390000),
  (9, 5, 5, 2, 'Túi Tote Vải Lanh Thêu Hoa Cúc', 'Handmade', 1, 245000, 245000),
  (10, 6, 9, 3, 'Khay Trà Gỗ Trắc Cũ Nghệ Nhân', '2Hand', 1, 520000, 520000),
  (11, 7, 8, 4, 'Máy Ảnh Film Cơ Cổ Điển 35mm', '2Hand', 1, 1850000, 1850000),
  (12, 8, 10, 4, 'Blazer Len Dạ Xám Cổ Điển', '2Hand', 1, 620000, 620000),
  (13, 8, 5, 2, 'Túi Tote Vải Lanh Thêu Hoa Cúc', 'Handmade', 1, 245000, 245000),
  (14, 9, 1, 2, 'Bình Hoa Gốm Men Tro Mộc', 'Handmade', 2, 420000, 840000),
  (15, 10, 4, 3, 'Đèn Bàn Gỗ Óc Chó Tối Giản', 'Handmade', 1, 680000, 680000),
  (16, 10, 11, 2, 'Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm', 'Handmade', 1, 275000, 275000),
  (17, 11, 12, 3, 'Đồng Hồ Để Bàn Vỏ Đồng Xưa', '2Hand', 1, 740000, 740000),
  (18, 11, 6, 3, 'Ví Da Bò Sáp Khâu Tay Thủ Công', 'Handmade', 1, 390000, 390000),
  (19, 12, 2, 2, 'Bộ Đôi Ly Espresso Gốm Đá', 'Handmade', 1, 340000, 340000),
  (20, 12, 7, 4, 'Đĩa Than City Pop Retro 1984', '2Hand', 1, 480000, 480000),
  (21, 13, 10, 4, 'Blazer Len Dạ Xám Cổ Điển', '2Hand', 1, 620000, 620000),
  (22, 13, 11, 2, 'Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm', 'Handmade', 1, 275000, 275000),
  (23, 14, 3, 4, 'Áo Khoác Denim Vintage Nhật', '2Hand', 1, 560000, 560000),
  (24, 15, 1, 2, 'Bình Hoa Gốm Men Tro Mộc', 'Handmade', 1, 420000, 420000),
  (25, 15, 9, 3, 'Khay Trà Gỗ Trắc Cũ Nghệ Nhân', '2Hand', 1, 520000, 520000),
  (26, 16, 6, 3, 'Ví Da Bò Sáp Khâu Tay Thủ Công', 'Handmade', 1, 390000, 390000),
  (27, 16, 11, 2, 'Bộ Nến Thơm Sáp Đậu Nành Hũ Gốm', 'Handmade', 1, 275000, 275000);

INSERT INTO reviews (id, product_id, customer_id, order_id, rating, comment, seller_reply, created_at) VALUES
  (1, 1, 5, 1, 5, 'Men tro lên màu mộc mạc cực đẹp, cầm nặng tay chắc chắn.', 'Cảm ơn bạn Hải Yến đã ủng hộ Gốm Mây Atelier ạ!', '2026-08-09'),
  (2, 5, 5, 1, 5, 'Vải lanh dày dặn, đường thêu sắc nét, đựng laptop rất ổn.', NULL, '2026-08-10'),
  (3, 3, 6, 2, 5, 'Áo 2hand mà sạch thơm như mới, phom mặc lên rất chất.', 'Shop cảm ơn Đức Anh nhiều, mong bạn ghé lại!', '2026-08-18'),
  (4, 7, 6, 2, 4, 'Đĩa nghe êm, bìa góc hơi sờn nhẹ đúng chất đồ sưu tầm.', NULL, '2026-08-19'),
  (5, 4, 7, 3, 5, 'Ánh đèn ấm dịu, đặt bàn làm việc nhìn gọn gàng hẳn.', 'Chúc bạn có những giờ đọc sách thư thái nhé!', '2026-08-29'),
  (6, 2, 5, 4, 5, 'Ly giữ nhiệt tốt, uống espresso buổi sáng đúng chuẩn.', NULL, '2026-09-08'),
  (7, 11, 5, 4, 5, 'Mùi tuyết tùng dịu nhẹ không gắt, bấc gỗ nghe vui tai.', NULL, '2026-09-09'),
  (8, 6, 8, 5, 5, 'Đường chỉ sáp rất đều, da bò thơm nhẹ.', 'Cảm ơn Gia Bảo đã tin tưởng Xưởng Mộc!', '2026-09-20'),
  (9, 8, 5, 7, 5, 'Shop đóng gói cực kỹ, máy đo sáng chuẩn, chụp cuộn đầu ưng ý.', 'Chúc bạn săn được nhiều khung hình đẹp!', '2026-10-15'),
  (10, 10, 7, 8, 5, 'Chất dạ xám dày đẹp, mặc khoác ngoài đi làm rất lịch sự.', NULL, '2026-10-23'),
  (11, 1, 8, 9, 4, 'Bình đẹp, giao hàng hơi chậm 1 ngày do mưa.', 'Shop xin lỗi vì giao trễ và đã gửi mã giảm cho đơn sau nhé!', '2026-11-02'),
  (12, 12, 6, 11, 5, 'Đồng hồ chạy êm ru, để bàn làm việc nhìn rất CEO.', NULL, '2026-11-22'),
  (13, 9, 5, NULL, 5, 'Gỗ trắc vân đẹp hiếm gặp, rất hợp không gian trà.', NULL, '2026-11-25'),
  (14, 2, 7, 12, 5, 'Mua lần thứ hai cho bạn cùng phòng, vẫn ưng ý.', NULL, '2026-12-01');

CREATE VIEW v_seller_performance AS
SELECT
  u.id AS seller_id,
  u.shop_name,
  u.city,
  COUNT(DISTINCT CASE WHEN o.id IS NOT NULL THEN oi.order_id END) AS total_orders,
  COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.qty ELSE 0 END), 0) AS units_sold,
  COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.line_total ELSE 0 END), 0) AS gross_revenue,
  ROUND(COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.line_total ELSE 0 END), 0) * 0.05, 0) AS platform_fee_5pct
FROM users u
LEFT JOIN order_items oi ON oi.seller_id = u.id
LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
WHERE u.role = 'seller'
GROUP BY u.id, u.shop_name, u.city;

CREATE VIEW v_customer_ltv AS
SELECT
  u.id AS customer_id,
  u.full_name,
  u.city,
  COUNT(o.id) AS order_count,
  COALESCE(SUM(o.total_amount), 0) AS total_spent,
  COALESCE(SUM(o.discount_amount), 0) AS total_saved,
  ROUND(AVG(o.total_amount), 0) AS avg_order_value
FROM users u
LEFT JOIN orders o ON o.customer_id = u.id AND o.status != 'cancelled'
WHERE u.role = 'customer'
GROUP BY u.id, u.full_name, u.city;

CREATE VIEW v_monthly_gmv AS
SELECT
  SUBSTR(created_at, 1, 7) AS month_key,
  COUNT(*) AS order_count,
  SUM(subtotal) AS gmv_subtotal,
  SUM(discount_amount) AS total_discount,
  SUM(total_amount) AS net_order_value
FROM orders
WHERE status != 'cancelled'
GROUP BY SUBSTR(created_at, 1, 7)
ORDER BY month_key ASC;
