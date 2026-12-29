import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldAlert, FileText, Info, Send } from 'lucide-react';
import type { BreadcrumbItem, StaticPageSlug } from '../types/movie';
import { CONTACT_EMAIL, SITE_NAME, SITE_URL, TELEGRAM_URL } from '../lib/nguonc';

interface InfoPageViewProps {
  page: StaticPageSlug;
  breadcrumbs: BreadcrumbItem[];
}

export const InfoPageView: React.FC<InfoPageViewProps> = ({ page, breadcrumbs }) => {
  const renderContent = () => {
    switch (page) {
      case 'gioi-thieu':
        return (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-300">
                <Info className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                Giới thiệu về {SITE_NAME}
              </h1>
            </div>
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                <strong className="text-white">{SITE_NAME}</strong> ({SITE_URL}) là website tổng hợp
                và chia sẻ thông tin phim ảnh trực tuyến dành cho khán giả Việt Nam, bao gồm phim
                bộ châu Á, phim lẻ chiếu rạp, hoạt hình anime và các chương trình truyền hình hấp
                dẫn.
              </p>
              <p>
                Chúng tôi tập trung tối ưu trải nghiệm xem phim trên mọi thiết bị — đặc biệt là
                điện thoại và máy tính bảng — với tốc độ tải nhanh, giao diện tối dễ nhìn và phân
                loại rõ ràng theo thể loại, quốc gia, ngôn ngữ và năm phát hành.
              </p>
              <h2 className="text-lg font-bold text-white pt-2">Điểm nổi bật</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                <li>Kho dữ liệu phim bộ, phim lẻ, hoạt hình anime và TV Shows cập nhật mỗi ngày.</li>
                <li>Hỗ trợ lọc theo thể loại, quốc gia, năm phát hành và ngôn ngữ (Vietsub, Thuyết Minh, Lồng Tiếng).</li>
                <li>Lưu phim yêu thích và lịch sử tập đang xem ngay trên trình duyệt cá nhân.</li>
                <li>Hoạt động ổn định, không sử dụng cửa sổ pop-up gây khó chịu ở lần mở trang đầu tiên.</li>
              </ul>
            </div>
          </>
        );

      case 'lien-he':
        return (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300">
                <Mail className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                Liên hệ {SITE_NAME}
              </h1>
            </div>
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                Mọi góp ý về nội dung, báo lỗi tập phim hoặc yêu cầu hợp tác, vui lòng liên hệ đội
                ngũ {SITE_NAME} qua các kênh chính thức dưới đây:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-colors flex items-start gap-3"
                >
                  <Mail className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">Email hỗ trợ &amp; bản quyền</p>
                    <p className="text-purple-300 text-sm mt-0.5">{CONTACT_EMAIL}</p>
                  </div>
                </a>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-500/50 transition-colors flex items-start gap-3"
                >
                  <Send className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">Cộng đồng Telegram</p>
                    <p className="text-sky-300 text-sm mt-0.5">Gia Nhập Nhóm Telegram</p>
                  </div>
                </a>
              </div>
            </div>
          </>
        );

      case 'chinh-sach-bao-mat':
        return (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300">
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                Chính sách bảo mật
              </h1>
            </div>
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                {SITE_NAME} tôn trọng quyền riêng tư của người truy cập. Website không yêu cầu đăng
                ký tài khoản và không thu thập thông tin cá nhân nhạy cảm như số điện thoại, địa chỉ
                hay dữ liệu thanh toán.
              </p>
              <h2 className="text-lg font-bold text-white pt-2">Dữ liệu lưu cục bộ trên thiết bị</h2>
              <p>
                Các tính năng <strong>Phim Yêu Thích</strong> và <strong>Lịch Sử Xem</strong> được
                lưu trữ hoàn toàn cục bộ trên trình duyệt của bạn (localStorage) và không gửi về máy
                chủ của chúng tôi. Bạn có thể xóa toàn bộ bất cứ lúc nào ngay trong mục Yêu Thích /
                Lịch Sử.
              </p>
              <h2 className="text-lg font-bold text-white pt-2">Liên kết bên thứ ba</h2>
              <p>
                Một số nội dung video nhúng và thông tin tham khảo (như IMDb, TMDB, Telegram) thuộc
                nền tảng bên thứ ba có chính sách bảo mật riêng. Nếu có thắc mắc, vui lòng gửi thư
                tới{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-purple-400 hover:underline">
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </div>
          </>
        );

      case 'dieu-khoan':
        return (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-amber-600/20 border border-amber-500/30 text-amber-300">
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                Điều khoản sử dụng
              </h1>
            </div>
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                Khi truy cập và sử dụng {SITE_NAME}, bạn đồng ý tuân thủ các nguyên tắc sử dụng dưới
                đây:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Không sử dụng công cụ tự động gây quá tải hoặc tấn công vào hệ thống website.</li>
                <li>Nội dung thông tin phim và nguồn phát được tổng hợp từ các API công khai bên thứ ba; {SITE_NAME} không lưu trữ tệp video gốc trên máy chủ của mình.</li>
                <li>{SITE_NAME} có quyền cập nhật, chỉnh sửa hoặc gỡ bỏ bất kỳ trang thông tin nào khi nhận được thông báo bản quyền hợp lệ.</li>
                <li>Mọi trao đổi vui lòng liên hệ qua email {CONTACT_EMAIL}.</li>
              </ul>
            </div>
          </>
        );

      case 'dmca':
        return (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-300">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                Báo cáo vi phạm bản quyền (DMCA)
              </h1>
            </div>
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              <p>
                {SITE_NAME} tôn trọng quyền sở hữu trí tuệ của các nhà sản xuất, tác giả và đơn vị
                phát hành. Website chỉ tổng hợp dữ liệu mô tả và liên kết nhúng công khai từ nguồn
                bên thứ ba, không trực tiếp lưu trữ tệp video trên máy chủ riêng.
              </p>
              <h2 className="text-lg font-bold text-white pt-2">Quy trình gửi yêu cầu gỡ bỏ</h2>
              <p>
                Nếu bạn là chủ sở hữu bản quyền (hoặc đại diện được ủy quyền) và muốn yêu cầu gỡ bỏ
                đường dẫn cụ thể trên {SITE_NAME}, vui lòng gửi email với đầy đủ thông tin sau:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Đường dẫn (URL) chính xác trên {SITE_URL} cần gỡ bỏ.</li>
                <li>Tên tác phẩm và bằng chứng sở hữu quyền tác giả hợp pháp.</li>
                <li>Thông tin liên hệ của bạn (họ tên, tổ chức, email chính thức).</li>
              </ul>
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 mt-4">
                Email tiếp nhận báo cáo bản quyền (DMCA):{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=DMCA%20Request%20-%20Xom%20Phim`}
                  className="font-bold text-white underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                <p className="text-xs text-rose-200/80 mt-1.5">
                  Chúng tôi cam kết phản hồi và xử lý các yêu cầu hợp lệ trong vòng 24–72 giờ làm việc.
                </p>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-[15px] md:px-[40px] pt-24 pb-16 space-y-6 box-border">
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          {breadcrumbs.map((bc, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <li key={bc.href} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-slate-600">/</span>}
                {isLast ? (
                  <span className="text-purple-300 font-semibold" aria-current="page">
                    {bc.name}
                  </span>
                ) : (
                  <Link to={bc.href} className="hover:text-white transition-colors">
                    {bc.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <article className="glass-panel rounded-2xl border border-white/10 p-6 sm:p-8 shadow-2xl">
        {renderContent()}
      </article>
    </div>
  );
};
