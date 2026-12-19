import { ArrowUp, Plus } from "lucide-react";
import { SECTIONS, SITE_CONTENT, type Language } from "@/lib/site-content";

const story = {
  en: {
    why: "Which record needs a closer look?",
    background: "A change in breathing can look different alongside a patient's vital signs and recent lab results. We started PulseMind to explore how clinicians could review these signals together for adults receiving mechanical ventilation in intensive care.",
    approach: "From the ward to one timeline",
    steps: [
      ["Overview", "Scan the board for a change in the order of cases."],
      ["Patient detail", "Follow the recent trend and read the explanation behind an estimate."],
      ["Parameter detail", "Trace a contributing measurement back to its value and time."],
    ],
    status: "Research prototype",
    progress: "Our current demo uses sample cases to explore how people move from the overview to the measurements. Clinical validation remains ahead of us.",
    questions: [
      ["Who makes the clinical decision?", "The clinical team. PulseMind is a read-only research tool. It cannot diagnose a patient, prescribe treatment or change ventilator settings."],
      ["What does the animated lung show?", "It is an illustration of breathing. Its motion is independent of patient measurements."],
      ["Does this page connect to a hospital?", "No. This introduction runs independently of the dashboard and uses no patient records."],
    ],
    team: "Meet the people behind PulseMind",
    contributors: "View project contributors",
    top: "Back to top",
  },
  vi: {
    why: "Hồ sơ nào cần được xem kỹ hơn?",
    background: "Một thay đổi về hô hấp có thể mang ý nghĩa khác khi đặt cạnh dấu hiệu sinh tồn và kết quả xét nghiệm gần nhất. Nhóm phát triển PulseMind để tìm hiểu cách bác sĩ có thể xem các tín hiệu này cùng lúc ở người lớn đang thở máy tại khoa hồi sức tích cực.",
    approach: "Theo dõi trên cùng một dòng thời gian",
    steps: [
      ["Tổng quan", "Xem những ca nào thay đổi thứ tự ưu tiên trên bảng theo dõi."],
      ["Chi tiết ca bệnh", "Theo dõi xu hướng gần đây và đọc giải thích cho từng ước tính."],
      ["Chi tiết thông số", "Đối chiếu giá trị và thời điểm ghi nhận của từng thông số liên quan."],
    ],
    status: "Nguyên mẫu nghiên cứu",
    progress: "Bản demo dùng các ca mô phỏng để tìm hiểu cách người xem đi từ bảng tổng quan đến từng thông số. Nhóm vẫn cần đánh giá nguyên mẫu trong môi trường lâm sàng.",
    questions: [
      ["Ai đưa ra quyết định lâm sàng?", "Đội ngũ y tế quyết định. PulseMind là công cụ nghiên cứu chỉ đọc, không chẩn đoán, chỉ định điều trị hay thay đổi cài đặt máy thở."],
      ["Hình phổi chuyển động thể hiện điều gì?", "Đây là hình minh hoạ nhịp thở. Chuyển động này không dựa trên số đo của bệnh nhân."],
      ["Trang này có kết nối với bệnh viện không?", "Không. Trang giới thiệu hoạt động độc lập với bảng theo dõi và không sử dụng hồ sơ bệnh nhân."],
    ],
    team: "Những người phát triển PulseMind",
    contributors: "Xem thành viên đóng góp",
    top: "Về đầu trang",
  },
} as const;

export function ProjectStory({ language }: { language: Language }) {
  const copy = story[language];
  const labels = SITE_CONTENT[language].navigation;
  return (
    <div className="relative mx-auto max-w-6xl pl-[8%] pr-[27%] pb-24 pt-[22svh] md:pr-[23%]">
      {SECTIONS.map((id, index) => (
        <section id={id} key={id} aria-labelledby={id + "-heading"}
          className="border-t border-[#1f3a4b]/20 pt-6 pb-16 md:pb-24">
          <h2 id={id + "-heading"} className="mb-6 flex gap-3 text-sm font-bold text-[#c51221]">
            <span aria-hidden="true">0{index + 1}</span>{labels[index]}
          </h2>
          {id !== "faq" && (
            <h3 className="mb-5 max-w-[21ch] text-balance text-[clamp(1.6rem,4vw,3.6rem)] leading-[1.12] font-bold tracking-tight">
              {{why: copy.why, approach: copy.approach, progress: copy.status, team: copy.team}[id]}
            </h3>
          )}
          {(id === "why" || id === "progress") && (
            <p className="max-w-[58ch] leading-relaxed text-[#435b69] md:text-lg">
              {id === "why" ? copy.background : copy.progress}
            </p>
          )}
          {id === "approach" && (
            <ol className="grid gap-6 pt-3 lg:grid-cols-3">
              {copy.steps.map(([title, text]) => (
                <li key={title} className="border-l-2 border-[#e92234] pl-4">
                  <h4 className="mb-2 font-bold">{title}</h4>
                  <p className="text-sm leading-relaxed text-[#435b69]">{text}</p>
                </li>
              ))}
            </ol>
          )}
          {id === "faq" && copy.questions.map(([question, answer]) => (
            <details key={question} className="group border-b border-[#1f3a4b]/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {question}<Plus aria-hidden="true" className="size-5 shrink-0 group-open:rotate-45" />
              </summary>
              <p className="pb-6 text-[#435b69]">{answer}</p>
            </details>
          ))}
          {id === "team" && (
            <a className="font-semibold underline underline-offset-4" href="https://github.com/traisam07/frontend-and-backend-FINAL/graphs/contributors">
              {copy.contributors}
            </a>
          )}
        </section>
      ))}
      <a className="inline-flex gap-2 font-semibold" href="#top">{copy.top}<ArrowUp aria-hidden="true" size={20} /></a>
    </div>
  );
}
