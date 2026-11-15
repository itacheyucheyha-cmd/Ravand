/**
 * seed فبلب روند — بازسازی دادهٔ نمونه از سند تحویل پروژه.
 * اجرا: bun prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { persianYear } from "../src/lib/services";

const db = new PrismaClient();

const IMG = {
  hero: "/img/hero-cnc.png",
  workshopWide: "/img/workshop-wide.png",
  cnc5axis: "/img/hero-cnc.png",
  cnc5axisB: "/img/svc-5axis.png",
  haas: "/img/mach-vmill.png",
  edm: "/img/mach-edm.png",
  scanner: "/img/mach-scanner.png",
  fdm: "/img/svc-fdm.png",
  fdmB: "/img/svc-fdm.png",
  sla: "/img/svc-sla.png",
  slaB: "/img/svc-sla.png",
  cad: "/img/svc-cad.png",
  cadB: "/img/svc-cad.png",
  lathe: "/img/svc-lathe.png",
  latheB: "/img/svc-lathe.png",
  turbine: "/img/svc-turbine.png",
  turbineB: "/img/svc-turbine.png",
  laser: "/img/svc-laser.png",
  laserB: "/img/svc-laser.png",
  blueprint: "/img/svc-metrology.png",
  blueprintB: "/img/svc-metrology.png",
  medical: "/img/svc-sla.png",
  medicalB: "/img/svc-sla.png",
  metalPrint: "/img/svc-turbine.png",
  metalPrintB: "/img/svc-fdm.png",
  cmm: "/img/svc-metrology.png",
  caliper: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/4fe898309f1f.jpg",
  tiRod: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/334f73fc6309.png",
  tiRodB: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/bb3fe4a12dde.jpg",
  alPlate: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/8c643d0e5f6d.jpg",
  alPlateB: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/e166c9136922.jpg",
  alTube: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/1947802f0c90.jpg",
  inconel: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d148ee2e70b0.jpg",
  inconelB: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/9b2c0f358b63.png",
  endmill: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/4cdd2b3f362d.jpg",
  collet: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/890befab769e.jpg",
  gasket: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/09dbd0dcc5c8.jpg",
  manifold: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/71e72b71a5f9.jpg",
  flange: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6d14f7844a0e.jpg",
  micro: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/a83c3b59d04a.jpg",
  cmm: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/e99e6d7c356c.jpg",
  tensile: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/63d42bd47bb2.jpg",
};

const Y = persianYear();
const code = (p: string, n: number) => `${p}-${Y}-${String(n).padStart(4, "0")}`;
const daysAgo = (n: number, h = 0) => new Date(Date.now() - n * 86400_000 - h * 3600_000);
const daysAhead = (n: number) => new Date(Date.now() + n * 86400_000);

async function main() {
  console.log("▶ شروع seed فبلب روند …");

  // پاک‌سازی (ترتیب FK)
  await db.workflowEvent.deleteMany();
  await db.workItem.deleteMany();
  await db.auditLog.deleteMany();
  await db.payment.deleteMany();
  await db.orderAddon.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.projectRequest.deleteMany();
  await db.projectFile.deleteMany();
  await db.projectMessage.deleteMany();
  await db.projectUpdate.deleteMany();
  await db.project.deleteMany();
  await db.caseStudyImage.deleteMany();
  await db.caseStudy.deleteMany();
  await db.productImage.deleteMany();
  await db.product.deleteMany();
  await db.productCategory.deleteMany();
  await db.addonService.deleteMany();
  await db.service.deleteMany();
  await db.machine.deleteMany();
  await db.serviceCategory.deleteMany();
  await db.articleComment.deleteMany();
  await db.article.deleteMany();
  await db.articleCategory.deleteMany();
  await db.courseRegistration.deleteMany();
  await db.course.deleteMany();
  await db.researchExperiment.deleteMany();
  await db.researchProject.deleteMany();
  await db.laboratory.deleteMany();
  await db.certification.deleteMany();
  await db.teamMember.deleteMany();
  await db.contactMessage.deleteMany();
  await db.grantRequest.deleteMany();
  await db.newsletterSubscriber.deleteMany();
  await db.session.deleteMany();
  await db.userCapability.deleteMany();
  await db.role.deleteMany();
  await db.customer.deleteMany();
  await db.user.deleteMany();
  await db.siteSetting.deleteMany();

  // ── تنظیمات سایت ──
  const settings: [string, string, string, string][] = [
    ["seller.name", "شرکت توسعه پردازان الکترونیک فیدار پارس راویس", "نام حقوقی فروشنده", "finance"],
    ["seller.brand", "فبلب روند", "نام برند", "general"],
    ["seller.address", "پارک علم و فناوری سیستان و بلوچستان، زاهدان، ایران", "نشانی کارگاه", "general"],
    ["contact.phone", "۰۵۴-۳۳۲۴۵۶۷۸", "تلفن کارگاه", "general"],
    ["contact.email", "info@ravandfablab.ir", "ایمیل", "general"],
    ["contact.hours", "شنبه تا چهارشنبه، ۸ تا ۱۶", "ساعت کاری", "general"],
    ["finance.tax_percent", "10", "درصد مالیات بر ارزش افزوده", "finance"],
    ["finance.default_currency", "IRR", "واحد پول", "finance"],
    ["theme.palette", "forest", "پالت رنگی سایت", "general"],
    ["theme.mode", "light", "حالت نمایش پیش‌فرض", "general"],
  ];
  for (const [key, value, label, group] of settings) {
    await db.siteSetting.create({ data: { key, value, label, group } });
  }

  // ── نقش‌ها ──
  const roles = [
    { code: "CUSTOMER", title: "مشتری", description: "دسترسی فقط به پرتال شخصی: سفارش‌ها، پروژه‌ها و فایل‌های خودش.", level: 10, capabilities: [] },
    { code: "SECRETARY", title: "منشی", description: "پاسخ‌گویی و پیگیری: تماس اولیه و جلو بردن درخواست تا مرحله بعد.", level: 20, capabilities: ["requests.view_assigned", "requests.create", "requests.advance", "inbox.claim", "inbox.answer", "inbox.handoff"] },
    { code: "EXPERT", title: "کارشناس فنی", description: "بررسی قابلیت ساخت، ثبت یادداشت DFM و قیمت‌گذاری اولیه.", level: 30, capabilities: ["requests.view_assigned", "requests.advance", "requests.quote", "inbox.claim", "inbox.answer", "inbox.handoff", "dfm.record"] },
    { code: "MANAGER", title: "مدیر", description: "دید کامل به همهٔ درخواست‌ها، قیمت‌گذاری، پرداخت‌ها و تبدیل به پروژه.", level: 40, capabilities: ["requests.view_all", "requests.view_assigned", "requests.advance", "requests.quote", "requests.payment", "requests.project_status", "inbox.claim", "inbox.answer", "inbox.handoff", "payments.manage", "workflow.repair"] },
    { code: "ADMIN", title: "مدیر سیستم", description: "دسترسی کامل به سیستم، از جمله مدیریت دسترسی‌ها.", level: 50, capabilities: ["*"] },
  ];
  for (const r of roles) {
    await db.role.create({ data: { ...r, capabilities: JSON.stringify(r.capabilities), isSystem: true } });
  }

  // ── کاربران ──
  const pwAdmin = hashPassword("admin1234");
  const pwStaff = hashPassword("ravand1234");
  const admin = await db.user.create({ data: { username: "admin", email: "admin@ravandfablab.ir", passwordHash: pwAdmin, role: "ADMIN", fullName: "مدیر سیستم", mobile: "09120000000", jobTitle: "مدیر سیستم" } });
  const manager = await db.user.create({ data: { username: "manager", email: "manager@ravandfablab.ir", passwordHash: pwStaff, role: "MANAGER", fullName: "مدیر عملیات", mobile: "09121110001", jobTitle: "مدیر عملیات" } });
  const expert = await db.user.create({ data: { username: "expert", email: "expert@ravandfablab.ir", passwordHash: pwStaff, role: "EXPERT", fullName: "کارشناس فنی", mobile: "09121110002", jobTitle: "کارشناس نمونه‌سازی" } });
  const secretary = await db.user.create({ data: { username: "secretary", email: "secretary@ravandfablab.ir", passwordHash: pwStaff, role: "SECRETARY", fullName: "منشی دفتر", mobile: "09121110003", jobTitle: "پاسخ‌گویی به مشتریان" } });
  const customerUser = await db.user.create({ data: { username: "customer", email: "customer@example.ir", passwordHash: pwStaff, role: "CUSTOMER", fullName: "مشتری نمونه", mobile: "09121234567", jobTitle: "کارشناس خرید" } });
  await db.user.create({ data: { username: "aliabed", email: "aliabed@example.ir", passwordHash: pwStaff, role: "CUSTOMER", fullName: "علی عابد", mobile: "09121112200", jobTitle: "" } });
  await db.user.create({ data: { username: "abed", email: "abed@example.ir", passwordHash: pwStaff, role: "CUSTOMER", fullName: "عابد کریمی", mobile: "09121113300", jobTitle: "" } });

  // پروندهٔ مشتری
  const customer = await db.customer.create({
    data: {
      code: code("CUS", 1), userId: customerUser.id, displayName: "شرکت آزمایشی",
      kind: "LEGAL", companyName: "شرکت آزمایشی پارس", email: "test@company.ir",
      mobile: "09121234567", province: "سیستان و بلوچستان", city: "زاهدان",
      address: "پارک علم و فناوری، ساختمان فناوری‌های پیشرفته", ndaSigned: true,
    },
  });

  // ── دسته‌های خدمات ──
  const catCad = await db.serviceCategory.create({ data: { slug: "cad", title: "طراحی مهندسی و CAD/CAM", titleEn: "Engineering Design & CAD/CAM", order: 0, summary: "از نقشهٔ کاغذی یا ایده تا فایل CAM آمادهٔ اجرا روی دستگاه." } });
  const catMachining = await db.serviceCategory.create({ data: { slug: "machining", title: "ماشین‌کاری CNC و برش", titleEn: "CNC Machining & Cutting", order: 1, summary: "فرز، تارینگ، برش سیمی و لیزر روی فلزات مهندسی." } });
  const catMaterials = await db.serviceCategory.create({ data: { slug: "materials", title: "متریال و شمش صنعتی", titleEn: "Industrial Materials & Billets", order: 2, summary: "شمش تیتانیوم، آلومینیوم و سوپرآلیاژ با گواهی متریال." } });
  await db.serviceCategory.create({ data: { slug: "inspection", title: "بازرسی و مترولوژی", titleEn: "Inspection & Metrology", order: 3, summary: "اندازه‌گیری CMM، گزارش ابعادی و آزمون مواد." } });

  // ── خدمات (۸) ──
  const services = [
    {
      slug: "cad-cam", categoryId: catCad.id, title: "طراحی CAD/CAM و مسیر ابزار", titleEn: "CAD/CAM & Toolpath",
      summary: "طراحی قطعه، تلرانس‌گذاری و تولید مسیر ابزار برای ماشین‌های کارگاه.",
      introduction: "فایل STEP، IGES یا حتی نقشهٔ کاغذی را می‌گیریم و مدل سه‌بعدی پارامتریک با تلرانس‌گذاری استاندارد تحویل می‌دهیم. اگر قطعه قرار است در همین کارگاه ساخته شود، مسیر ابزار را هم آماده می‌کنیم تا زمان setup روی دستگاه کم شود.",
      customerProblem: "نقشه‌ای دارید که مشخص نیست روی کدام فرایند قابل ساخت است، یا مدلی که تلرانسش با توان دستگاه نمی‌خواند و نمونه‌سازی چند باره خرج می‌دهد.",
      solution: "ابتدا بازبینی DFM انجام می‌شود: هندسه، دیواره‌های نازک، شعاع‌های داخل گوشه و تلرانس‌های بحرانی مشخص می‌شوند. بعد مدل نهایی و مسیر ابزار با PowerMill خروجی گرفته می‌شود.",
      processSteps: "دریافت فایل و نقشه\nبازبینی قابلیت ساخت (DFM)\nمدل‌سازی پارامتریک\nتلرانس‌گذاری مطابق ISO 2768\nتولید مسیر ابزار و شبیه‌سازی\nتحویل فایل‌ها",
      deliverables: "فایل STEP/IGES مدل نهایی، نقشهٔ دوبعدی PDF با تلرانس‌گذاری، فایل CAM و گزارش شبیه‌سازی.",
      targetCustomers: "شرکت‌های صنعتی، استارتاپ‌های سخت‌افزاری و واحدهای R&D دانشگاهی.",
      tolerance: "±۰٫۰۵ میلیمتر", maxDimensions: "۵۰۰×۴۰۰×۴۰۰ میلیمتر", materials: "آلومینیوم، فولاد، تیتانیوم، اینکونل",
      leadTime: "۳ تا ۷ روز کاری", minQuantity: 1, isFeatured: true, cover: IMG.cad, order: 1,
    },
    {
      slug: "milling", categoryId: catMachining.id, title: "ماشین‌کاری فرز و CNC چندمحوره", titleEn: "CNC Milling",
      summary: "فرز ۳ تا ۵ محوره روی آلومینیوم، استیل، تیتانیوم و اینکونل.",
      introduction: "قلب کارگاه: فرز پنج‌محوره DMU 50 برای قطعات پیچیده و فرز سه‌محوره Haas VF-2 برای قطعات منشوری. از تک‌قطعهٔ نمونه تا سری ۵۰۰ عددی.",
      customerProblem: "قطعه‌ای دارید که سازندهٔ فعلی نمی‌تواند تلرانسش را بگیرد، یا قالب‌گیری آن ممکن نیست و ماشین‌کاری از بلوک تنها راه است.",
      solution: "برنامهٔ ماشین‌کاری چندمرحله‌ای با خنک‌کاری پرفشار برای آلیاژهای سخت. برای قطعات پنج‌محوره، setup واحد به‌جای چند setup و خطای انباشته.",
      processSteps: "دریافت مدل و نقشه\nانتخاب متریال و گیراژ\nبرنامه‌نویسی CAM\nماشین‌کاری خشن و نهایی\nپس‌پردازش (سنگ، تمیزکاری)\nبازرسی ابعادی و تحویل",
      deliverables: "قطعهٔ نهایی به‌همراه گزارش اندازه‌گیری و گواهی متریال (در صورت درخواست).",
      targetCustomers: "صنایع خودرو، هوافضا، تجهیزات پزشکی و پیمانکاران صنعتی.",
      tolerance: "±۰٫۰۲ میلیمتر", maxDimensions: "۵۰۰×۴۰۰×۴۰۰ میلیمتر (پنج‌محوره)", materials: "آلومینیوم ۶۰۶۱/۷۰۷۵، فولاد ابزار، تیتانیوم، اینکونل",
      leadTime: "۳ تا ۱۰ روز کاری", minQuantity: 1, isFeatured: true, cover: IMG.cnc5axisB, order: 2,
    },
    {
      slug: "turning", categoryId: catMachining.id, title: "تورینگ و ماشین‌کاری قطعات دوار", titleEn: "Turning",
      summary: "ساخت شافت، بوش و قطعات دوار با تلرانس محیطی پایین.",
      introduction: "قطعات دوار از قطر ۲ تا ۱۵۰ میلی‌متر روی دستگاه تورینگ CNC. شافت‌های آبکاری‌شده، بوش‌های مس‌کاری و پین‌های دقیق.",
      customerProblem: "شافتی شکسته یا فرسوده‌اید که نقشهٔ اصلی موجود نیست، یا سری کوچکی از بوش‌های دقیق لازم دارید که بازار نمی‌فروشد.",
      solution: "در صورت نبود نقشه، با اسکن سه‌بعدی و مهندسی معکوس مدل بازسازی می‌شود؛ بعد تورینگ با تلرانس محیطی ±۰٫۰۱ و آبکاری در صورت نیاز.",
      processSteps: "نمونه یا نقشه\nبازسازی مدل (در صورت نیاز)\nبرنامهٔ تورینگ\nساخت خشن و نهایی\nآبکاری/عملیات حرارتی (برون‌سپاری)\nکنترل هم‌محوری و تحویل",
      deliverables: "قطعهٔ دوار نهایی با گزارش هم‌محوری و زبری سطح.",
      targetCustomers: "تعمیرگاه‌های صنعتی، صنایع پمپ و شیرآلات.",
      tolerance: "±۰٫۰۱ میلیمتر", maxDimensions: "قطر ۱۵۰ × طول ۴۰۰ میلیمتر", materials: "فولاد ۴۱۴۰، استیل ۳۱۶، برنج، آلومینیوم",
      leadTime: "۲ تا ۷ روز کاری", minQuantity: 1, isFeatured: true, cover: IMG.lathe, order: 3,
    },
    {
      slug: "inconel", categoryId: catMachining.id, title: "ماشین‌کاری اینکونل ۷۱۸ و سوپرآلیاژها", titleEn: "Inconel 718 Machining",
      summary: "پروانه توربین، پره و قطعات مقاوم دما با ابزار کاربیدی و خنک‌کاری پرفشار.",
      introduction: "اینکونل ۷۱۸ کارسخت می‌شود، ابزار را می‌خورد و بی‌برنامه ماشین‌کاری‌اش پرهزینه است. ما با سرعت برش پایین، عمق برش ثابت و خنک‌کاری ۷۰ بار این آلیاژ را می‌بُریم.",
      customerProblem: "قطعهٔ دما-بالا دارید که سازنده‌های عمومی ساختش را نمی‌پذیرند یا قیمت غیرقابل دفاع می‌دهند.",
      solution: "برنامهٔ برش اختصاصی برای سوپرآلیاژهای پایه نیکل، ابزار کاربید سمانته با پوشش PVD و اندازه‌گیری ۱۰۰٪ ابعاد بحرانی.",
      processSteps: "بررسی هندسه و تلرانس\nانتخاب گیراژ و ابزار\nماشین‌کاری با خنک‌کاری پرفشار\nتراشکاری نهایی\nآزمون سختی و بازرسی\nتحویل با گزارش",
      deliverables: "قطعهٔ نهایی، گزارش CMM و گواهی متریال AMS 5663.",
      targetCustomers: "تعمیر توربین، نیروگاه‌ها و صنایع نفت و گاز.",
      tolerance: "±۰٫۰۵ میلیمتر", maxDimensions: "۵۰۰×۴۰۰×۴۰۰ میلیمتر", materials: "اینکونل ۷۱۸، هستلوی، وaspaloy",
      leadTime: "۷ تا ۲۱ روز کاری", minQuantity: 1, isFeatured: true, cover: IMG.turbine, order: 4,
    },
    {
      slug: "sheet-metal", categoryId: catMachining.id, title: "خم و برش ورق فلزی", titleEn: "Sheet Metal Processing",
      summary: "برش لیزر، خم، پانچ و جوش ورق از ۰٫۵ تا ۶ میلی‌متر.",
      introduction: "برش لیزر ورق تا ۶ میلی‌متر، خم CNC با حفظ زاویه و جوش TIG برای قطعات ورقی. از براکت تک‌عددی تا شاسی سری‌ساز.",
      customerProblem: "براکت یا شاسی ورقی لازم دارید که استحکام و ابعادش بعد از خم تضمین شود، نه فقط روی کاغذ.",
      solution: "برش لیزر با لبهٔ بدون پلیسه، محاسبهٔ بازشدگی خم در مدل و کنترل زاویه با گونیای دیجیتال.",
      processSteps: "فایل DXF/DWG\nتولید برش لیزر\nخم CNC\nجوش و پرداخت\nپوشش‌دهی (برون‌سپاری)\nبازرسی و بسته‌بندی",
      deliverables: "قطعهٔ ورقی نهایی با نقشهٔ بازشدگی برای سری بعدی.",
      targetCustomers: "تابلوسازان، سازندگان تجهیزات و صنایع غذایی.",
      tolerance: "±۰٫۱ میلیمتر", maxDimensions: "ورق ۱۵۰۰×۳۰۰۰ میلیمتر", materials: "ورق فولادی، گالوانیزه، استیل ۳۰۴/۳۱۶، آلومینیوم",
      leadTime: "۲ تا ۵ روز کاری", minQuantity: 1, isFeatured: false, cover: IMG.laser, order: 5,
    },
    {
      slug: "3d-print", categoryId: catMachining.id, title: "چاپ سه‌بعدی صنعتی", titleEn: "Industrial 3D Printing",
      summary: "FDM با پلیمرهای مهندسی، SLA با رزین دقیق و راهنمای انتخاب فناوری.",
      introduction: "دو مسیر: FDM برای قطعات عملکردی با ABS، PETG، نایلون و ULTEM؛ SLA برای نمونه‌های ظریف با جزئیات ۰٫۰۲۵ میلی‌متری. قبل از چاپ، جهت‌گیری و پرکنندگی قطعه با شما چک می‌شود.",
      customerProblem: "پروتوتایپی می‌خواهید که هم سریع باشد و هم تحت بار تست شود؛ یا قطعه‌ای با هندسهٔ داخلی که با ماشین‌کاری ساختنی نیست.",
      solution: "انتخاب متریال بر اساس دمای کاری و بار مکانیکی، چاپ با پارامترهای ثابت و پس‌پردازش سطح در صورت نیاز به نمای نهایی.",
      processSteps: "فایل STL/STEP\nبررسی ضخامت دیواره و جهت چاپ\nچاپ\nپس‌پردازش (پشتیبانی، سنباده، رنگ)\nاندازه‌گیری ابعاد کلیدی\nتحویل",
      deliverables: "قطعهٔ چاپ‌شده + گزارش پارامترهای چاپ برای تکرارپذیری.",
      targetCustomers: "تیم‌های محصول، پزشکان (گاید جراحی)، پژوهشگران.",
      tolerance: "±۰٫۱ میلیمتر", maxDimensions: "۳۵۰×۲۵۰×۲۵۰ میلیمتر (SLA)", materials: "ABS، PETG، Nylon، ULTEM 9085، رزین مهندسی",
      leadTime: "۱ تا ۵ روز کاری", minQuantity: 1, isFeatured: true, cover: IMG.fdmB, order: 6,
    },
    {
      slug: "biomedical", categoryId: catMachining.id, title: "ساخت قطعات بیومدیکال", titleEn: "Biomedical Components",
      summary: "پروتز، گاید جراحی و قطعات پزشکی با متریال قابل استریل و مستندسازی کامل.",
      introduction: "قطعات پزشکی سه ویژگی می‌خواهند: متریال زیست‌سازگار (PEEK، تیتانیوم گرید ۵)، تلرانس تنگ و مستندسازی قابل ارائه به مراجع. هر سه در این خدمت پوشش داده می‌شود.",
      customerProblem: "گاید یا پروتز سفارشی لازم دارید که با تصاویر CT هم‌راستا باشد و در اتاق عمل استریل بماند.",
      solution: "بازسازی مدل از CT، طراحی مسیر پین‌ها، ساخت با رزین یا PEEK قابل استریل و بسته‌بندی جداگانه با شماره سری.",
      processSteps: "دریافت تصاویر CT/MRI\nبازسازی مدل آناتومیک\nطراحی گاید و تأیید جراح\nساخت\nبسته‌بندی استریل\nتحویل با مستندات",
      deliverables: "قطعهٔ پزشکی + گزارش انطباق ابعادی و شناسنامهٔ متریال.",
      targetCustomers: "جراحان ارتوپدی، شرکت‌های تجهیزات پزشکی.",
      tolerance: "±۰٫۰۵ میلیمتر", maxDimensions: "بر اساس مدل آناتومیک", materials: "PEEK، تیتانیوم Ti-6Al-4V (ASTM F147)، رزین جراحی",
      leadTime: "۵ تا ۱۵ روز کاری", minQuantity: 1, isFeatured: false, cover: IMG.medical, order: 7,
    },
    {
      slug: "dfm", categoryId: catCad.id, title: "بررسی قابلیت ساخت (DFM)", titleEn: "Design for Manufacturability",
      summary: "تحلیل هندسهٔ قطعه قبل از ساخت و پیشنهاد اصلاح برای ارزان‌تر و سریع‌تر شدن.",
      introduction: "قبل از اینکه فایل به دستگاه برسد، یک مهندس هندسه را از دید ساخت بررسی می‌کند: شعاع داخل گوشه، نسبت عمق به قطر، تلرانس‌های غیرضروری و ویژگی‌هایی که هزینه را چند برابر می‌کنند.",
      customerProblem: "طراحی آمادهٔ تولید دارید اما نمی‌دانید کدام جزئیات آن قیمت ساخت را بالا می‌برد.",
      solution: "گزارش کتبی DFM: فهرست ویژگی‌های پرهزینه، پیشنهاد اصلاح و برآورد اثر هر اصلاح روی قیمت و زمان تحویل.",
      processSteps: "دریافت فایل\nتحلیل هندسه و تلرانس‌ها\nشناسایی گلوگاه‌ها\nپیشنهاد اصلاح\nجلسهٔ تأیید با طراح\nگزارش نهایی",
      deliverables: "گزارش DFM با فهرست اصلاحات پیشنهادی روی مدل علامت‌گذاری‌شده.",
      targetCustomers: "تیم‌های طراحی محصول و مهندسی مشتریان صنعتی.",
      tolerance: "", maxDimensions: "", materials: "مستقل از متریال",
      leadTime: "۲ تا ۴ روز کاری", minQuantity: 1, isFeatured: false, cover: IMG.blueprint, order: 8,
    },
  ];
  const svc: Record<string, string> = {};
  for (const s of services) {
    const row = await db.service.create({ data: s });
    svc[s.slug] = row.id;
  }

  // ── ماشین‌آلات (۶) ──
  const machines = [
    { code: "CNC-01", name: "مرکز ماشین‌کاری پنج‌محوره", modelName: "DMU 50", manufacturer: "DMG MORI", categoryId: catMachining.id, workEnvelope: "۵۰۰×۴۰۰×۴۰۰ میلیمتر", axisCount: 5, accuracy: "±۰٫۰۰۵ میلیمتر", specNotes: "میله‌گیر ۲۰ ظرفیت، گردش ۱۸۰۰۰ RPM، خنک‌کاری پرفشار ۷۰ بار.", status: "OPERATIONAL", utilizationPercent: 78, photo: IMG.cnc5axis, order: 0 },
    { code: "CNC-02", name: "فرز عمودی سه‌محوره", modelName: "VF-2", manufacturer: "Haas", categoryId: catMachining.id, workEnvelope: "۷۶۲×۴۰۶×۵۰۸ میلیمتر", axisCount: 3, accuracy: "±۰٫۰۱ میلیمتر", specNotes: "مغز ۱۲ هزار دور، میز ۸۱۰ میلی‌متری، تعویض ابزار ۲۰ ظرفی.", status: "OPERATIONAL", utilizationPercent: 85, photo: IMG.haas, order: 1 },
    { code: "CNC-03", name: "دستگاه برش سیمی (Wire EDM)", modelName: "MX2400", manufacturer: "Mitsubishi", categoryId: catMachining.id, workEnvelope: "۴۰۰×۳۰۰×۲۲۰ میلیمتر", axisCount: 2, accuracy: "±۰٫۰۰۵ میلیمتر", specNotes: "برش پروفیل سخت‌کاری‌شده با سیم برنجی؛ بدون تنش حرارتی روی قطعه.", status: "OPERATIONAL", utilizationPercent: 62, photo: IMG.edm, order: 2 },
    { code: "SCAN-01", name: "اسکنر سه‌بعدی لیزری دستی", modelName: "C-Track 500", manufacturer: "Creaform", categoryId: catCad.id, workEnvelope: "تا ۴ متر با تکرارپذیری", axisCount: 3, accuracy: "۰٫۰۳۴ میلیمتر", specNotes: "اسکن قطعه بدون نقشه برای مهندسی معکوس؛ خروجی STL نقطه‌چینی.", status: "OPERATIONAL", utilizationPercent: 45, photo: IMG.scanner, order: 3 },
    { code: "PRINT-01", name: "چاپگر سه‌بعدی FDM صنعتی", modelName: "F370", manufacturer: "Stratasys", categoryId: catMaterials.id, workEnvelope: "۳۵۵×۲۵۵×۲۵۵ میلیمتر", axisCount: 3, accuracy: "±۰٫۲ میلیمتر", specNotes: "کابین داغ؛ ABS-CF، PETG، Nylon و ULTEM 9085.", status: "IDLE", utilizationPercent: 55, photo: IMG.fdm, order: 4 },
    { code: "PRINT-02", name: "چاپگر SLA بزرگ", modelName: "Form 3L", manufacturer: "Formlabs", categoryId: catMaterials.id, workEnvelope: "۳۳۵×۲۰۰×۳۰۰ میلیمتر", axisCount: 3, accuracy: "۰٫۰۲۵ میلیمتر", specNotes: "رزین مهندسی Tough و Durable؛ مناسب گاید جراحی و نمونهٔ ظریف.", status: "MAINTENANCE", utilizationPercent: 30, photo: IMG.sla, order: 5 },
  ];
  for (const m of machines) {
    await db.machine.create({ data: { ...m, lastMaintenance: daysAgo(40), nextMaintenance: daysAhead(50) } });
  }

  // ── دسته‌های محصول ──
  const pcSteel = await db.productCategory.create({ data: { slug: "steel", title: "شمش و ورق فلزی", titleEn: "Steel & Metal Stock", order: 0, summary: "شمش تیتانیوم، آلومینیوم و سوپرآلیاژ با گواهی متریال." } });
  const pcTooling = await db.productCategory.create({ data: { slug: "tooling", title: "ابزار و ملحقات ماشین‌کاری", titleEn: "Tooling & Accessories", order: 1, summary: "تیغه، کالکت و ابزار اندازه‌گیری." } });
  const pcParts = await db.productCategory.create({ data: { slug: "parts", title: "قطعات ساخته‌شده سفارشی", titleEn: "Custom Parts", order: 2, summary: "قطعات آمادهٔ ساخته‌شده در کارگاه." } });
  const pcDigital = await db.productCategory.create({ data: { slug: "digital", title: "فایل‌های دیجیتال STL/CAD", titleEn: "Digital Files", order: 3, summary: "مدل‌های آماده برای چاپ و ماشین‌کاری." } });

  // ── محصولات (۱۱) ──
  const products = [
    { sku: "TI64-ROD-20MM", slug: "ti64-rod-20mm", categoryId: pcSteel.id, kind: "MATERIAL", title: "شمش تیتانیوم Ti-6Al-4V ⌀۲۰ میلیمتر", titleEn: "Titanium Ti-6Al-4V Rod 20mm", grade: "Ti-6Al-4V (Grade 5)", standard: "ASTM F147", dimensions: "قطر ۲۰ × طول ۲۰۰ میلیمتر", tensileStrength: "۱۰۳۰ مگاپاسکال", hardness: "۳۶ HRC", density: "4.43 g/cm³", weightGram: 180, price: 1850000, comparePrice: 100, unit: "گرم", leadTimeDays: 5, stock: 200, isFeatured: true, hasMaterialCertificate: true, certificateNotes: "گواهی آنالیز شیمیایی کارخانهٔ ذوب", cover: IMG.tiRod, summary: "شمش تیتانیوم گرید ۵ با آنالیز کامل، مناسب قطعات هوافضا و پزشکی.", description: "شمش گرد Ti-6Al-4V با گواهی متریال ASTM F147. هر شمش شمارهٔ ذوب دارد و آنالیز شیمیایی و مکانیکی آن به‌صورت PDF پیوست می‌شود. قیمت بر حسب گرم محاسبه می‌شود و برش به طول دلخواه امکان‌پذیر است." },
    { sku: "TI64-ROD-40MM", slug: "ti64-rod-40mm", categoryId: pcSteel.id, kind: "MATERIAL", title: "شمش تیتانیوم Ti-6Al-4V ⌀۴۰ میلیمتر", titleEn: "Titanium Ti-6Al-4V Rod 40mm", grade: "Ti-6Al-4V (Grade 5)", standard: "ASTM F147", dimensions: "قطر ۴۰ × طول ۲۰۰ میلیمتر", tensileStrength: "۱۰۳۰ مگاپاسکال", hardness: "۳۶ HRC", density: "4.43 g/cm³", weightGram: 720, price: 3200000, comparePrice: 200, unit: "گرم", leadTimeDays: 5, stock: 100, isFeatured: true, hasMaterialCertificate: true, certificateNotes: "گواهی آنالیز شیمیایی کارخانهٔ ذوب", cover: IMG.tiRodB, summary: "شمش ضخیم‌تر برای قطعات با قطر بالاتر؛ همان گرید و استاندارد.", description: "برای فلنج‌ها، بدنه‌های زیر فشار و قطعات ارتوپدی. تلرانس قطر برشی ±۰٫۱ میلی‌متر است و در صورت درخواست، پیش‌ماشین‌کاری انجام می‌شود." },
    { sku: "AL7075-PLATE-10MM", slug: "al7075-plate-10mm", categoryId: pcSteel.id, kind: "MATERIAL", title: "ورق آلومینیوم 7075-T6 ضخامت ۱۰ میلیمتر", titleEn: "Aluminum 7075-T6 Plate 10mm", grade: "7075-T6", standard: "AMS 4078", dimensions: "۲۰۰×۱۰۰×۱۰ میلیمتر", tensileStrength: "۵۷۲ مگاپاسکال", hardness: "۱۵۰ HB", density: "2.81 g/cm³", weightGram: 56, price: 420000, comparePrice: 30, unit: "گرم", leadTimeDays: 7, stock: 150, isFeatured: true, hasMaterialCertificate: true, certificateNotes: "گواهی متریال AMS 4078", cover: IMG.alPlate, summary: "ورق آلومینیوم ۷۰۷۵-T6 برای قطعات سازه‌ای و قالب.", description: "آلیاژ ۷۰۷۵-T6 بالاترین استحکام را در میان آلومینیوم‌های رایج دارد. برش به ابعاد سفارشی با ارهٔ نواری انجام می‌شود." },
    { sku: "AL6061-TUBE-30X5", slug: "al6061-tube-30x5", categoryId: pcSteel.id, kind: "MATERIAL", title: "لوله آلومینیوم 6061-T6 ۳۰×۵", titleEn: "Aluminum 6061-T6 Tube 30x5mm", grade: "6061-T6", standard: "AMS 4139", dimensions: "قطر خارجی ۳۰، ضخامت دیواره ۵ میلیمتر", tensileStrength: "۲۹۰ مگاپاسکال", hardness: "۹۵ HB", density: "2.70 g/cm³", weightGram: 100, price: 98000, comparePrice: 50, unit: "گرم", leadTimeDays: 10, stock: 300, isFeatured: true, hasMaterialCertificate: false, cover: IMG.alTube, summary: "لولهٔ آلومینیومی برای شاسی، رادیاتور و ساخت‌های سبک.", description: "قطر خارجی ۳۰ با دیوارهٔ ۵ میلی‌متر؛ مناسب ماشین‌کاری سطح نشیمن و رزوه‌کاری. طول استاندارد ۵۰۰ میلی‌متر." },
    { sku: "INCONEL718-ROD-25", slug: "inconel718-rod-25", categoryId: pcSteel.id, kind: "MATERIAL", title: "شمش اینکونل ۷۱۸ ⌀۲۵ میلیمتر", titleEn: "Inconel 718 Rod 25mm", grade: "Inconel 718", standard: "AMS 5663", dimensions: "قطر ۲۵ × طول ۳۰۰ میلیمتر", tensileStrength: "۱۲۴۰ مگاپاسکال", hardness: "۳۶ HRC", density: "8.19 g/cm³", weightGram: 310, price: 8500000, comparePrice: 150, unit: "گرم", leadTimeDays: 14, stock: 60, isFeatured: true, hasMaterialCertificate: true, certificateNotes: "گواهی متریال AMS 5663 با گزارش دوجانبه", cover: IMG.inconel, summary: "سوپرآلیاژ پایه نیکل برای قطعات دمای بالا؛ موجودی محدود.", description: "اینکونل ۷۱۸ محلول‌پذیرشده و پیرسخت‌شده. برای پروانه، پره و اتصالات دمای بالا. سفارش بالای موجودی، ۲ هفته زمان تحویل اضافه دارد." },
    { sku: "SPINDLE-ER32-ADAPTER", slug: "spindle-er32-adapter", categoryId: pcTooling.id, kind: "TOOLING", title: "آداپتور اسپیندل BT40 به ER32", titleEn: "ER32 Collet Chuck Adapter", dimensions: "BT40 → ER32", weightGram: 120, price: 1850000, comparePrice: 120, unit: "عدد", leadTimeDays: 3, stock: 15, isFeatured: false, cover: IMG.collet, summary: "آداپتور پرسیس با ران ۰٫۰۰۵ میلی‌متر.", description: "بدنهٔ فولاد ابزار سخت‌کاری‌شده؛ بالانس در ۱۲ هزار دور. مناسب فرز عمودی با اسپیندل BT40." },
    { sku: "MILL-CUTTER-6MM", slug: "mill-cutter-6mm", categoryId: pcTooling.id, kind: "TOOLING", title: "تیغه فرز ۶ میلیمتر کاربیدی ۴ لبه", titleEn: "6mm Carbide End Mill", dimensions: "⌀۶ × ۴ لبه", weightGram: 8, price: 380000, comparePrice: 8, unit: "عدد", leadTimeDays: 2, stock: 50, isFeatured: false, cover: IMG.endmill, summary: "تیغه همه‌کاره برای آلومینیوم و فولاد.", description: "کاربید سمانته با پوشش TiAlN؛ برای برش خشک یا خنک‌کاری معمولی. مناسب سرعت‌های متوسط تولید." },
    { sku: "SEAL-GASKET-SET", slug: "seal-gasket-set", categoryId: pcParts.id, kind: "COMPONENT", title: "ست واشر و درزگیر سفارشی", titleEn: "Custom Seal & Gasket Set", dimensions: "بر اساس نقشه", weightGram: 15, price: 580000, comparePrice: 15, unit: "ست", leadTimeDays: 7, stock: 200, isFeatured: false, cover: IMG.gasket, summary: "برش لیزری واشر از NBR، سیلیکون یا PTFE طبق نقشه.", description: "فایل DXF واشر را بفرستید؛ برش لیزری با تلرانس ±۰٫۱ و انتخاب متریال بر اساس سیال کاری. حداقل سفارش ۵ عدد." },
    { sku: "MANIFOLD-AL7075", slug: "manifold-al7075", categoryId: pcParts.id, kind: "COMPONENT", title: "مانیفولد آلومینیومی CNC", titleEn: "Aluminum CNC Manifold", dimensions: "ساخت از بلوک ۷۰۷۵", weightGram: 250, price: 3200000, comparePrice: 250, unit: "عدد", leadTimeDays: 10, stock: 5, isFeatured: false, hasMaterialCertificate: true, cover: IMG.manifold, summary: "مانیفولد روتیسه‌کاری‌شده با گزارش اندازه‌برداری.", description: "مسیرهای داخلی روتیسه و پلمب‌شده؛ تست فشار ۲۰۰ بار انجام و گزارش آن پیوست می‌شود. موجودی محدود، ساخت مجدد ۱۰ روز." },
    { sku: "FLANGE-TI64", slug: "flange-ti64", categoryId: pcParts.id, kind: "COMPONENT", title: "فلنج تیتانیومی", titleEn: "Titanium Flange", dimensions: "ساخته‌شده با گواهی متریال", weightGram: 340, price: 6800000, comparePrice: 340, unit: "عدد", leadTimeDays: 10, stock: 8, isFeatured: false, hasMaterialCertificate: true, cover: IMG.flange, summary: "فلنج Ti-6Al-4V با گواهی F147 و اندازه‌گیری CMM.", description: "ماشین‌کاری از شمش گرید ۵؛ سطح نشیمن سنگ‌خورده با زبری Ra ۰٫۸. هر قطعه شناسنامهٔ متریال جداگانه دارد." },
    { sku: "CAD-FLANGE-STL", slug: "cad-flange-stl", categoryId: pcDigital.id, kind: "DIGITAL", title: "فایل CAD فلنج استاندارد DN50", titleEn: "DN50 Flange CAD File", dimensions: "DN50 / PN16", weightGram: 0, price: 350000, comparePrice: 0, unit: "فایل", leadTimeDays: 0, stock: 0, isFeatured: false, trackInventory: false, digitalFile: "/files/dn50-flange-step.txt", cover: IMG.blueprintB, summary: "مدل STEP و STL فلنج DN50 آمادهٔ چاپ و ماشین‌کاری.", description: "بستهٔ دانلود شامل STEP پارامتریک، STL تفکیک‌شده و نقشهٔ PDF با تلرانس‌گذاری. لایسنس استفادهٔ تجاری تک‌کاربره." },
  ];
  for (const p of products) {
    await db.product.create({ data: { ...p, lowStockThreshold: 5, trackInventory: p.trackInventory ?? (p.kind !== "DIGITAL") } });
  }

  // گالری محصولات
  const gal: [string, string, string][] = [
    ["ti64-rod-20mm", IMG.tiRodB, "شمش گرید ۵ با مهر شماره ذوب"],
    ["al7075-plate-10mm", IMG.alPlateB, "ورق AMS 4078 — برش به ابعاد"],
    ["inconel718-rod-25", IMG.inconelB, "شمش ۷۱۸ با گواهی دوجانبه"],
    ["manifold-al7075", IMG.manifold, "مسیرهای روتیسه‌شده و تست فشار"],
    ["flange-ti64", IMG.flange, "سطح نشیمن سنگ‌خورده Ra ۰٫۸"],
  ];
  for (const [slug, image, caption] of gal) {
    const prod = await db.product.findUnique({ where: { slug } });
    if (prod) await db.productImage.create({ data: { productId: prod.id, image, caption, order: 0 } });
  }

  // ── خدمات تکمیلی سبد ──
  const addons = [
    { code: "ENG_REPORT", title: "گزارش فنی مهندسی", description: "گزارش کتبی محاسبات و اندازه‌گیری‌های قطعه شما.", price: 1200000, order: 0 },
    { code: "CERTIFICATE_COA", title: "گواهی متریال COA", description: "پیوست گواهی آنالیز شیمیایی و مکانیکی متریال.", price: 800000, order: 1 },
    { code: "RUSH_48H", title: "ساخت فوری ۴۸ ساعته", description: "جلو افتادن سفارش در صف تولید؛ مشروط به ظرفیت.", price: 2500000, order: 2 },
    { code: "MARKING", title: "حک لیزری شماره سریال", description: "حک شناسهٔ یکتا یا برند روی قطعه.", price: 450000, order: 3 },
  ];
  for (const a of addons) await db.addonService.create({ data: a });

  // ── تیم (۸) ──
  const team = [
    { slug: "ahmad-mohammadi", fullName: "دکتر احمد محمدی", position: "مدیرعامل و پژوهشگر ارشد", group: "SCIENTIFIC", degree: "دکترای مهندسی مکانیک — دانشگاه صنعتی شریف", specialty: "مواد پیشرفته، متالورژی پودر و ساخت افزودنی فلزی", publicationsCount: 12, patentsCount: 3, isAvailableForMeeting: true, email: "a.mohammadi@ravand-fablab.ir", orcid: "0000-0002-1825-0097", bio: "بیش از ۱۵ سال تجربه در طراحی و راه‌اندازی خطوط ساخت دیجیتال. مدیر راهبردی فبلب روند و مسئول توسعهٔ فناوری‌های ساخت افزودنی فلزی در شرق کشور.", skills: "مدیریت راهبردی\nمهندسی مکانیک\nمتالورژی پودر\nساخت افزودنی فلزی (SLM/DMLS)\nتحلیل اجزای محدود (FEA)\nنگارش مقاله علمی", certifications: "دکترای مهندسی مکانیک — دانشگاه صنعتی شریف\nعضو انجمن مهندسی مکانیک ایران\nدورهٔ تخصصی ASTM در آزمون مواد", order: 0 },
    { slug: "fatemeh-rezaei", fullName: "دکتر فاطمه رضایی", position: "مدیر پروژه‌ها و تحلیلگر ارشد", group: "SCIENTIFIC", degree: "دکترای مهندسی صنایع — دانشگاه تهران", specialty: "مدیریت پروژه، تحلیل مالی و بهینه‌سازی فرایند", publicationsCount: 8, patentsCount: 1, isAvailableForMeeting: true, email: "f.rezaei@ravand-fablab.ir", orcid: "0000-0001-5109-3700", bio: "مسئول برنامه‌ریزی و کنترل پروژه‌های فبلب روند. متخصص در برآورد هزینهٔ ساخت، تحلیل امکان‌سنجی فنی-اقتصادی و بهینه‌سازی زمان تحویل.", skills: "مدیریت پروژه (PMBOK)\nتحلیل مالی\nبرآورد هزینه ساخت\nبهینه‌سازی فرایند\nتحلیل امکان‌سنجی\nMS Project", certifications: "گواهی‌نامهٔ PMP — مدیریت پروژه\nدورهٔ تحلیل مالی پروژه‌های صنعتی\nدکترای مهندسی صنایع — دانشگاه تهران", order: 1 },
    { slug: "ali-karimi", fullName: "علی کریمی", position: "مهندس مکانیک و CAD/CAM", group: "SUPERVISOR", degree: "کارشناسی ارشد مهندسی مکانیک — دانشگاه سیستان و بلوچستان", specialty: "طراحی سه‌بعدی و برنامه‌نویسی ماشین‌ابزار CNC", publicationsCount: 5, patentsCount: 0, isAvailableForMeeting: true, email: "a.karimi@ravand-fablab.ir", bio: "مسئول طراحی مکانیکال و آماده‌سازی مسیر ابزار. طراح قطعات صنعتی با تلرانس‌های دقیق و مسئول کنترل کیفیت ابعادی نمونه‌های ساخته‌شده.", skills: "SolidWorks\nFusion 360\nAutoCAD\nPowerMill\nبرنامه‌نویسی G-Code\nتلرانس‌گذاری GD&T\nطراحی قالب و فیکسچر", certifications: "گواهی‌نامهٔ SolidWorks Professional\nدورهٔ تخصصی GD&T\nگواهی‌نامهٔ ایمنی ماشین‌ابزار", order: 2 },
    { slug: "maryam-hosseini", fullName: "مریم حسینی", position: "مهندس تولید و کنترل کیفیت", group: "SUPERVISOR", degree: "کارشناسی مهندسی مواد — دانشگاه فردوسی مشهد", specialty: "برنامه‌ریزی تولید و بازرسی ابعادی", publicationsCount: 4, patentsCount: 0, isAvailableForMeeting: true, email: "m.hosseini@ravand-fablab.ir", bio: "مسئول زمان‌بندی تولید، مدیریت موجودی متریال و بازرسی کیفیت خروجی. گزارش‌های ابعادی را با دستگاه CMM تهیه و انطباق قطعه با نقشه را تأیید می‌کند.", skills: "بازرسی ابعادی CMM\nکنترل کیفیت (QC)\nبرنامه‌ریزی تولید\nISO 9001\nآنالیز ریشه‌ای (RCA)\nمیکروسکوپ اندازه‌گیری", certifications: "ممیز داخلی ISO 9001\nدورهٔ تخصصی اندازه‌گیری CMM\nکارشناسی مهندسی مواد — دانشگاه فردوسی مشهد", order: 3 },
    { slug: "hasan-abbasi", fullName: "حسن عباسی", position: "کارشناس چاپ سه‌بعدی و پروتوتایپ", group: "TECHNICIAN", degree: "کارشناسی مهندسی مکانیک — دانشگاه آزاد زاهدان", specialty: "فناوری‌های ساخت افزودنی پلیمری", publicationsCount: 3, patentsCount: 0, isAvailableForMeeting: false, email: "h.abbasi@ravand-fablab.ir", bio: "اپراتور ارشد دستگاه‌های چاپ سه‌بعدی. مسئول انتخاب پارامترهای چاپ، آماده‌سازی فایل STL و پرداخت نهایی نمونه‌های اولیه.", skills: "FDM\nSLA / DLP\nMJF\nآماده‌سازی فایل STL\nSlicing و تنظیم پارامتر\nپس‌پردازش نمونه", certifications: "دورهٔ تخصصی چاپ سه‌بعدی صنعتی\nگواهی‌نامهٔ اپراتوری پرینتر رزینی", order: 4 },
    { slug: "sara-nouri", fullName: "مهندس سارا نوری", position: "متخصص مهندسی معکوس و اسکن سه‌بعدی", group: "TECHNICIAN", degree: "کارشناسی ارشد مهندسی مکانیک — دانشگاه صنعتی اصفهان", specialty: "اسکن سه‌بعدی و بازسازی مدل CAD", publicationsCount: 3, patentsCount: 1, isAvailableForMeeting: true, email: "s.nouri@ravand-fablab.ir", orcid: "0000-0003-1415-9269", bio: "متخصص مهندسی معکوس قطعات صنعتی بدون نقشه. از اسکن سه‌بعدی تا بازسازی کامل مدل پارامتریک قابل ویرایش را انجام می‌دهد.", skills: "اسکنر Creaform\nGeomagic Design X\nبازسازی CAD\nپردازش ابر نقطه\nمهندسی معکوس\nتحلیل انحراف ابعادی", certifications: "دورهٔ تخصصی مهندسی معکوس Geomagic\nکارشناسی ارشد مهندسی مکانیک — دانشگاه صنعتی اصفهان", order: 5 },
    { slug: "reza-tavakoli", fullName: "رضا توکلی", position: "کارشناس آزمایشگاه و آزمون مواد", group: "LAB", degree: "کارشناسی مهندسی مواد — دانشگاه شهید باهنر کرمان", specialty: "آزمون‌های مکانیکی و متالوگرافی", publicationsCount: 2, patentsCount: 0, isAvailableForMeeting: false, email: "r.tavakoli@ravand-fablab.ir", bio: "مسئول آزمون‌های کشش، سختی‌سنجی و بررسی ریزساختار. گزارش‌های آزمایشگاهی مورد نیاز پروژه‌های حساس را تهیه می‌کند.", skills: "آزمون کشش\nسختی‌سنجی (Rockwell/Vickers)\nمتالوگرافی\nمیکروسکوپ الکترونی (SEM)\nآنالیز شکست", certifications: "دورهٔ تخصصی متالوگرافی\nکارشناسی مهندسی مواد — دانشگاه شهید باهنر کرمان", order: 6 },
    { slug: "mehdi-rahimi", fullName: "مهدی رحیمی", position: "اپراتور ارشد CNC", group: "TECHNICIAN", degree: "فوق دیپلم ماشین‌کاری — آموزشکدهٔ فنی زاهدان", specialty: "راه‌اندازی و بهره‌برداری ماشین‌های پنج‌محوره", publicationsCount: 0, patentsCount: 0, isAvailableForMeeting: false, email: "m.rahimi@ravand-fablab.ir", bio: "۱۲ سال سرویس شبانه‌روزی روی DMU 50. مسئول گیراژهای سفارشی، تراش ابزار و ست‌آپ سری‌های کوچک.", skills: "ست‌آپ پنج‌محوره\nتراش ابزار\nخواندن نقشه\nسیستم اندازه‌گیری روی دستگاه\nنگهداری پیشگیرانه", certifications: "گواهی اپراتوری DMG MORI\nدورهٔ ایمنی ماشین‌ابزار", order: 7 },
  ];
  for (const t of team) await db.teamMember.create({ data: t });

  // ── گواهی‌ها ──
  await db.certification.create({ data: { title: "ISO 9001:2015", issuer: "ISO", description: "سیستم مدیریت کیفیت طراحی و ساخت قطعات صنعتی.", certificateNo: "IR-9-Q-48211", issuedDate: new Date("2020-01-01") } });
  await db.certification.create({ data: { title: "ISO 13485:2016", issuer: "ISO", description: "الزامات سیستم مدیریتی برای تجهیزات پزشکی (قطعات سفارشی).", certificateNo: "IR-1-M-10477", issuedDate: new Date("2021-06-15") } });
  await db.certification.create({ data: { title: "EC — ارزیابی انطباق", issuer: "CE", description: "انطباق قطعات ساخته‌شده با دستورالعمل‌های فنی اروپا.", certificateNo: "EC-78/2009", issuedDate: new Date("2019-03-01") } });

  // ── دوره‌ها ──
  const courses = [
    { slug: "fusion360", kind: "COURSE", level: "BEGINNER", title: "آموزش جامع Fusion 360", summary: "از مدل‌سازی اولیه تا خروجی CAM؛ ۱۵ جلسه کارگاهی با پروژهٔ واقعی.", description: "دورهٔ عملی طراحی و ساخت با Fusion 360. هر جلسه یک تمرین از قطعات واقعی کارگاه؛ در پایان شرکت‌کننده یک قطعهٔ طراحی‌شدهٔ خود را روی دستگاه می‌سازد.", syllabus: "مبانی مدل‌سازی اسکچ\nمدل‌سازی قطعه و مونتاژ\nنقشه‌کشی و تلرانس‌گذاری\nماشین‌کاری ۲٫۵ محوره در CAM\nپس‌پردازش و خروجی G-Code\nپروژهٔ پایانی: ساخت قطعه روی CNC", prerequisites: "آشنایی مقدماتی با نقشه‌کشی صنعتی", audience: "دانشجویان مهندسی و تکنسین‌های تولید", capacity: 40, sessionCount: 15, durationHours: 40, price: 8500000, status: "OPEN", startDate: daysAhead(20), endDate: daysAhead(85), scheduleNote: "دوشنبه و چهارشنبه، ۱۶ تا ۱۸", isFeatured: true, cover: IMG.cadB, instructorName: "علی کریمی" },
    { slug: "inconel-training", kind: "WORKSHOP", level: "INTERMEDIATE", title: "آشنایی با اینکونل و سوپرآلیاژها", summary: "یک روز فشرده: خواص، چالش‌های ماشین‌کاری و انتخاب ابزار.", description: "کارگاه تخصصی برای ماشین‌کاران و برنامه‌نویسان CNC که با فولاد و آلومینیوم کار کرده‌اند و می‌خواهند وارد ماشین‌کاری سوپرآلیاژ شوند.", syllabus: "خواص ۷۱۸ و آلیاژهای هم‌خانواده\nپدیدهٔ کارسختی و اثر آن بر برش\nانتخاب ابزار و پوشش‌ها\nسرعت برش و پیشروی در عمل\nخنک‌کاری پرفشار\nمطالعهٔ موردی: پروانه توربین", prerequisites: "تجربهٔ ماشین‌کاری CNC", audience: "اپراتورها و CAM-پروگرمرها", capacity: 8, sessionCount: 2, durationHours: 8, price: 3500000, status: "OPEN", startDate: daysAhead(12), endDate: daysAhead(13), scheduleNote: "پنج‌شنبه، ۹ تا ۱۷", isFeatured: false, cover: IMG.inconelB, instructorName: "دکتر احمد محمدی" },
    { slug: "3d-print-industrial", kind: "COURSE", level: "BEGINNER", title: "چاپ سه‌بعدی صنعتی", summary: "انتخاب فناوری و متریال برای قطعات عملکردی؛ ۱۰ جلسه.", description: "تفاوت FDM و SLA و MJF از دید کاربرد؛ طراحی برای چاپ (DfAM) و تست قطعهٔ چاپی. جلسهٔ پایانی در کارگاه برگزار می‌شود.", syllabus: "فناوری‌های ساخت افزودنی\nانتخاب متریال بر اساس کارکرد\nطراحی برای چاپ (DfAM)\nتنظیم پارامتر و slicing\nپس‌پردازش و تست\nبازدید کارگاه و چاپ پروژه", prerequisites: "ندارد", audience: "طراحان محصول و علاقه‌مندان ساخت", capacity: 30, sessionCount: 10, durationHours: 30, price: 6500000, status: "OPEN", startDate: daysAhead(30), endDate: daysAhead(75), scheduleNote: "شنبه‌ها، ۱۷ تا ۲۰", isFeatured: true, cover: IMG.fdm, instructorName: "حسن عباسی" },
  ];
  for (const c of courses) await db.course.create({ data: c });

  // ثبت‌نام‌های نمونه
  const fusion = await db.course.findUnique({ where: { slug: "fusion360" } });
  if (fusion) {
    await db.courseRegistration.create({ data: { code: code("REG", 1), courseId: fusion.id, participantName: "سارا محمدی", participantPhone: "09121112233", participantEmail: "09121112233@example.com", status: "CONFIRMED", amount: fusion.price } });
    await db.courseRegistration.create({ data: { code: code("REG", 2), courseId: fusion.id, participantName: "رضا کریمی", participantPhone: "09122223344", participantEmail: "09122223344@example.com", status: "CONFIRMED", amount: fusion.price } });
    await db.courseRegistration.create({ data: { code: code("REG", 3), courseId: fusion.id, participantName: "مریم حسینی", participantPhone: "09123334455", participantEmail: "09123334455@example.com", status: "WAITLIST", amount: fusion.price } });
  }

  // ── تحقیق و توسعه ──
  const rnd1 = await db.researchProject.create({ data: { code: code("RND", 1), slug: "aluminum-additive", title: "ساخت قطعات آلومینیومی با چاپ پودر فلز", summary: "توسعهٔ فناوری چاپ سه‌بعدی فلز برای قطعات مقاوم", description: "بررسی پارامترهای چاپ SLM برای آلیاژ AlSi10Mg و مقایسهٔ خواص مکانیکی نمونه‌های چاپی با قطعات ریختگی.", researchArea: "ساخت افزودنی فلز", stage: "RESEARCH", trlLevel: 2, startDate: daysAgo(200), targetDate: daysAhead(160), progressPercent: 40, estimatedBudget: 800000000, isPublic: true, cover: IMG.metalPrint, order: 0, partners: "دانشگاه سیستان و بلوچستان" } });
  await db.researchProject.create({ data: { code: code("RND", 2), slug: "medical-implant", title: "توسعهٔ قطعات بیومدیکال فلزی", summary: "طراحی و ساخت نمونهٔ پروتزهای سفارشی", description: "طراحی توپولوژی-بهینه‌شدهٔ پروتز تیتانیومی بر اساس مدل CT بیمار و ساخت با روش‌های تفریق و افزودنی.", researchArea: "بیومواد", stage: "CONCEPT", trlLevel: 3, startDate: daysAgo(90), targetDate: daysAhead(280), progressPercent: 15, estimatedBudget: 1200000000, isPublic: true, cover: IMG.medicalB, order: 1, partners: "دانشکدهٔ پزشکی زاهدان" } });

  await db.researchExperiment.create({ data: { projectId: rnd1.id, title: "آزمون کشش نمونهٔ SLM", hypothesis: "استحکام کششی نمونهٔ چاپ‌شده به روش SLM با نمونهٔ ریختگی برابر است", method: "تست کشش تک‌محوره طبق ASTM E8", result: "استحکام تسلیم ۸۹٪ نمونهٔ ریختگی به‌دست آمد", conclusion: "تفاوت معنادار در استحکام نهایی دیده نشد", outcome: "PARTIAL", conductedBy: "رضا توکلی", conductedAt: daysAgo(60) } });
  await db.researchExperiment.create({ data: { projectId: rnd1.id, title: "بهینه‌سازی پارامتر چاپ", hypothesis: "کاهش ضخامت لایه، تخلخل را کاهش می‌دهد", method: "چاپ نمونه با سه ضخامت لایه و اندازه‌گیری چگالی", result: "تخلخل از ۲٫۱٪ به ۰٫۶٪ کاهش یافت", conclusion: "ضخامت لایهٔ ۳۰ میکرون بهترین توازن را دارد", outcome: "SUCCESS", conductedBy: "دکتر احمد محمدی", conductedAt: daysAgo(30) } });

  // ── آزمایشگاه‌ها ──
  await db.laboratory.create({ data: { name: "آزمایشگاه متالوگرافی", summary: "برش، مانت، سنباده و بررسی ریزساختار نمونه‌های فلزی", equipment: "مانت گرم، پرس سنباده، میکروسکوپ نوری ۱۰۰۰×، اچ‌کننده", capabilities: "متالوگرافی|سختی‌سنجی|میکروسکوپ نوری", accreditation: "ISO/IEC 17025", photo: IMG.micro, order: 0 } });
  await db.laboratory.create({ data: { name: "آزمایشگاه اندازه‌گیری دقیق", summary: "اندازه‌گیری ابعادی و تلرانس‌سنجی قطعات صنعتی", equipment: "CMM سه‌محوره، پروفایلومتر، زبری‌سنج", capabilities: "CMM|پروفایلومتر|زبری‌سنجی", accreditation: "ISO 9001", photo: IMG.cmm, order: 1 } });
  await db.laboratory.create({ data: { name: "آزمایشگاه مکانیک", summary: "تست کشش، فشار و خستگی مواد مهندسی", equipment: "دستگاه کشش ۲۵۰ کیلونیوتنی، سختی‌سنج راکول", capabilities: "کشش تک‌محوره|سختی راکول|خستگی", accreditation: "ISO 6892", photo: IMG.tensile, order: 2 } });

  // ── دانش‌نامه ──
  const acMat = await db.articleCategory.create({ data: { slug: "materials", title: "متریال و متالورژی", summary: "هر آنچه دربارهٔ مواد مهندسی", order: 0 } });
  const acMach = await db.articleCategory.create({ data: { slug: "machining", title: "ماشین‌کاری و CNC", summary: "تکنیک‌ها و ابزارها", order: 1 } });
  const acAdd = await db.articleCategory.create({ data: { slug: "additive", title: "ساخت افزودنی", summary: "چاپ سه‌بعدی و پودر فلز", order: 2 } });

  const artInconel = await db.article.create({ data: { slug: "inconel-machining", categoryId: acMach.id, kind: "ARTICLE", title: "ماشین‌کاری اینکونل ۷۱۸", subtitle: "راهنمای عملی انتخاب ابزار، سرعت برش و خنک‌کاری برای سوپرآلیاژهای پایه نیکل", excerpt: "راهنمای عملی انتخاب ابزار، سرعت برش و خنک‌کاری برای سوپرآلیاژهای پایه نیکل — نوشته‌شده از تجربهٔ کارگاه، نه از کتاب.", authorName: "تیم فنی فبلب روند", tags: "CNC، اینکونل، سوپرآلیاژ", isFeatured: true, readMinutes: 9, viewCount: 214, cover: IMG.turbineB, publishedAt: daysAgo(45), body: "## چرا اینکونل چالش‌برانگیز است\n\nاینکونل ۷۱۸ یکی از سوپرآلیاژهای پایه نیکل است که مقاومت عالی در دمای بالا دارد، اما همین خواص ماشین‌کاری آن را دشوار می‌کند. هرچه قطعه گرم‌تر می‌شود، سخت‌تر می‌شود — و ابزار شما زودتر از آنچه فکر می‌کنید می‌شکند.\n\n### کارسختی حین برش\n\nاین آلیاژ در برابر تغییر شکل، سریع کارسخت می‌شود. به همین دلیل عمق برش باید ثابت بماند تا ابزار در لایهٔ سخت‌شده فرو نرود. اگر عمق برش را کم کنید و دفعهٔ بعد به همان نقطه برگردید، عملاً دارید روی فلز سخت‌شده کار می‌کنید.\n\n## انتخاب ابزار\n\nکاربید سمانته با پوشش PVD گزینهٔ استاندارد است. سرعت برش پایین و نرخ پیشروی بالاتر، عمر ابزار را به‌طور محسوس افزایش می‌دهد. در تست‌های خودمان، تیغهٔ گرد با شعاع گوشهٔ ۰٫۸ میلی‌متر بهترین توازن عمر ابزار و کیفیت سطح را داشت.\n\n### خنک‌کاری پرفشار\n\nخنک‌کاری با فشار ۷۰ بار به شکستن براده کمک می‌کند و گرمای ناحیهٔ برش را از ابزار دور می‌کند. بدون آن، برادهٔ اینکونل به لبهٔ ابزار جوش می‌شود و لبه را می‌کند.\n\n## جمع‌بندی کارگاهی\n\n- سرعت برش را نصف فولاد ابزار بگیرید\n- پیشروی را کم نکنید؛ براده باید ضخیم بماند\n- خنک‌کاری پرفشار داشته باشید یا اصلاً اینکونل را خشک نبُرید\n- تلرانس‌های نهایی را در چند پاس نهایی سبک بگیرید" } });

  await db.article.create({ data: { slug: "dfm-guide", categoryId: acMach.id, kind: "GUIDE", title: "اصول طراحی برای ساخت (DFM)", subtitle: "چگونه طراحی قطعه را طوری اصلاح کنیم که ساخت آن سریع‌تر و ارزان‌تر شود", excerpt: "چگونه طراحی قطعه را طوری اصلاح کنیم که ساخت آن سریع‌تر و ارزان‌تر شود — با مثال از قطعات واقعی.", authorName: "تیم فنی فبلب روند", tags: "DFM، طراحی، نمونه‌سازی", isFeatured: false, readMinutes: 6, viewCount: 178, cover: IMG.blueprint, publishedAt: daysAgo(80), body: "## هزینه در طراحی تعیین می‌شود\n\nهشتاد درصد هزینهٔ ساخت یک قطعه، قبل از اینکه فایل به دستگاه برسد مشخص شده است. این جملهٔ معروف تولید، در کارگاه هر روز خودش را تکرار می‌کند.\n\n## پنج اصلاح پرتکرار\n\n### ۱. شعاع داخل گوشه\n\nگوشهٔ تیز داخل، ابزار را وادار به کندن کامل مواد می‌کند. شعاع حداقل برابر یک‌سوم عمق پرداخت بگذارید.\n\n### ۲. تلرانس‌های غیرضروری\n\nهر تلرانسی که واقعاً لازم نیست، پول است. نقشه‌ها را مرور کنید: فقط سطوح نشیمن و مونتاژ تلرانس تنگ می‌خواهند.\n\n### ۳. دیواره‌های نازک\n\nزیر ۱ میلی‌متر در آلومینیوم و زیر ۰٫۸ در فولاد، قطعه در گیراژ می‌لرزد. یا دیواره را ضخیم کنید یا فیکسچر سفارشی را در قیمت ببینید.\n\n### ۴. عمق کیسه‌ها\n\nنسبت عمق به قطر ابزار را زیر ۴ نگه دارید؛ بالاتر از آن، تخلیهٔ براده مشکل می‌شود.\n\n### ۵. ویژگی‌های پشت هم\n\nسوراخ‌هایی که از دو طرف باید هم‌راستا باشند، setup دوباره می‌خواهند. اگر ممکن است از یک طرف طراحی کنید.\n\n## نتیجه\n\nقبل از ارسال فایل برای استعلام، این پنج مورد را چک کنید. در صورت تردید، خدمت DFM ما همین بازبینی را با گزارش کتبی انجام می‌دهد." } });

  await db.article.create({ data: { slug: "metal-3d-printing", categoryId: acAdd.id, kind: "WHITEPAPER", title: "چاپ سه‌بعدی پودر فلز", subtitle: "مروری بر فناوری‌های SLM و DMLS و کاربردهای صنعتی آن‌ها", excerpt: "مروری بر فناوری‌های SLM و DMLS و کاربردهای صنعتی آن‌ها؛ کجا جایگزین ماشین‌کاری می‌شود و کجا نمی‌شود.", authorName: "تیم فنی فبلب روند", tags: "چاپ سه‌بعدی، SLM، پودر فلز", isFeatured: false, readMinutes: 12, viewCount: 342, cover: IMG.metalPrintB, publishedAt: daysAgo(120), body: "## مقدمه\n\nچاپ پودر فلز (SLM/DMLS) لایه‌به‌لایه با لیزر، پودر فلزی را ذوب می‌کند. نتیجه: هندسه‌هایی که با هیچ فرایند تفریقی ساخته نمی‌شوند — کانال‌های داخلی مارپیچ، سازه‌های شبکه‌ای (lattice) و قطعات یکپارچه به‌جای مونتاژ چند تکه.\n\n## کجا می‌ارزد\n\n- قطعات با کانال داخلی برای خنک‌کاری یا سیال\n- سبک‌سازی با سازهٔ شبکه‌ای در قطعات هوافضا\n- قطعات سفارشی پزشکی بر اساس مدل CT\n- سری‌های بسیار کوچک بدون هزینهٔ قالب\n\n## کجا نمی‌ارزد\n\nقطعات منشوری ساده، سری‌های بزرگ و جاهایی که سطح نهایی ماشین‌کاری لازم است. چاپ فلز قطعه را تمام‌شده تحویل نمی‌دهد؛ تقریباً همیشه پس‌ماشین‌کاری لازم است.\n\n## خطاهای رایج\n\nتخلخل ناشی از پارامتر اشتباه، تنش پسماند و نیاز به حمایت‌ساختار (support) که بعداً باید جدا شود. طراحی DfAM این‌ها را از ابتدا مدیریت می‌کند.\n\n## وضعیت در کارگاه ما\n\nخط پژوهشی چاپ پودر فلز ما در مرحلهٔ تحقیق است؛ نمونه‌های AlSi10Mg با تخلخل زیر ۱٪ چاپ شده‌اند. تا رسیدن به خدمت عمومی، مسیر پیشنهادی مشتریان ماشین‌کاری از بلوک یا چاپ پلیمری عملکردی است." } });

  await db.articleComment.create({ data: { articleId: artInconel.id, name: "مهندس رضایی", email: "rezaei@example.com", body: "ممنون از توضیح دقیق دربارهٔ کارسختی. برای تلرانس زیر ۰٫۰۲ چه پیشنهادی دارید؟", isApproved: true } });
  await db.articleComment.create({ data: { articleId: artInconel.id, name: "سارا محمدی", email: "sara@example.com", body: "بخش خنک‌کاری پرفشار واقعاً کاربردی بود.", isApproved: true } });

  await db.newsletterSubscriber.create({ data: { email: "info@example.com", fullName: "کاربر نمونه", confirmedAt: daysAgo(30) } });
  await db.newsletterSubscriber.create({ data: { email: "engineer@factory.ir", fullName: "مهندس کارخانه", confirmedAt: daysAgo(20) } });

  // ── نمونه‌کارها ──
  const csService = await db.service.findUnique({ where: { slug: "dfm" } });
  const machiningService = await db.service.findUnique({ where: { slug: "inconel" } });
  await db.caseStudy.create({ data: { slug: "turbine-blade", title: "بازطراحی پروانه توربین صنعتی", industry: "صنعت نیروگاهی", serviceId: csService?.id, summary: "عمر پره از ۹۰۰۰ به بیش از ۲۰۰۰۰ ساعت رسید و بازده توربین ۴٫۲ درصد بهبود یافت.", problem: "پروانه توربین پس از ۹۰۰۰ ساعت کار دچار ترک‌خوردگی نوک پره شده بود و تلرانس ابعادی از محدودهٔ مجاز خارج شده بود.", analysis: "بررسی شکست نشان داد تنش حرارتی موضعی در ریشهٔ پره متمرکز شده است. تحلیل اجزای محدود، هندسهٔ ریشه را بازطراحی کرد.", solution: "پره با هندسهٔ اصلاح‌شده از اینکونل ۷۱۸ ماشین‌کاری شد و پوشش ضدحرارت اعمال گردید.", result: "عمر پره از ۹۰۰۰ به بیش از ۲۰۰۰۰ ساعت رسید و بازده توربین ۴٫۲ درصد بهبود یافت.", material: "اینکونل ۷۱۸", tolerance: "±۰٫۰۵ میلی‌متر", leadTime: 18, customerDisplayName: "کارفرمای صنعتی", isFeatured: true, cover: IMG.turbine, publishedAt: daysAgo(60), order: 0 } });
  const csMedical = await db.caseStudy.create({ data: { slug: "medical-guide", title: "ساخت گاید جراحی سفارشی", industry: "تجهیزات پزشکی", serviceId: machiningService?.id, summary: "دقت جای‌گذاری پین به زیر ۰٫۵ میلی‌متر رسید و زمان جراحی ۲۵ درصد کاهش یافت.", problem: "جراح نیاز به گاید دقیق برای هدایت پین در جراحی ستون فقرات داشت.", analysis: "مدل سه‌بعدی از تصاویر CT ساخته شد و مسیر پین‌ها طراحی گردید.", solution: "گاید با پرینتر رزینی پزشکی و متریال قابل استریل ساخته شد.", result: "دقت جای‌گذاری پین به زیر ۰٫۵ میلی‌متر رسید و زمان جراحی ۲۵ درصد کاهش یافت.", material: "رزین جراحی", tolerance: "±۰٫۱ میلی‌متر", leadTime: 6, customerDisplayName: "مرکز درمانی تخصصی", isFeatured: false, cover: IMG.medical, publishedAt: daysAgo(35), order: 1 } });
  await db.caseStudyImage.create({ data: { caseStudyId: csMedical.id, image: IMG.medicalB, caption: "گاید استریل‌شده آمادهٔ اتاق عمل", order: 0 } });
  await db.caseStudyImage.create({ data: { caseStudyId: csMedical.id, image: IMG.blueprintB, caption: "برنامه‌ریزی مسیر پین‌ها روی مدل CT", order: 1 } });

  // ── پروژه و فعالیت (برای پرتال مشتری) ──
  const project = await db.project.create({ data: { code: code("PRJ", 1), title: "ساخت نمونهٔ اولیهٔ پروانه توربین", customerId: customer.id, serviceId: svc["inconel"], managerId: manager.id, description: "ماشین‌کاری پروانه از بلوک اینکونل ۷۱۸ با تلرانس ±۰٫۰۵ و گزارش کامل اندازه‌گیری.", status: "QC", priority: "HIGH", material: "اینکونل ۷۱۸", dimensions: "Ø۱۵۰×۲۵ میلیمتر", tolerance: "±۰٫۰۵ میلیمتر", quantity: 1, deadline: daysAhead(30), budget: 250000000, progressPercent: 75, startDate: daysAgo(25) } });

  const updates = [
    { title: "شروع بررسی DFM", stage: "UNDER_REVIEW", progressPercent: 10, isImportant: false, body: "نقشه‌ها دریافت شد و بررسی قابلیت ساخت آغاز گردید.", occurredAt: daysAgo(22), technicalNotes: "تلرانس بحرانی: ±۰٫۰۵ میلیمتر" },
    { title: "تأیید طراحی و شروع نمونه‌سازی", stage: "PROTOTYPING", progressPercent: 45, isImportant: true, body: "هندسهٔ نهایی تأیید شد. نمونه‌سازی با اینکونل ۷۱۸ آغاز شد.", occurredAt: daysAgo(14), technicalNotes: "بلوک ۷۱۸ با گواهی AMS 5663 تخصیص یافت." },
    { title: "کنترل کیفیت نمونهٔ اول", stage: "QC", progressPercent: 75, isImportant: true, body: "ابعاد نمونه با CMM اندازه‌گیری شد؛ انحراف زیر ۰٫۰۳ میلی‌متر.", occurredAt: daysAgo(3), technicalNotes: "گزارش CMM پیوست پرونده شد." },
  ];
  for (const u of updates) await db.projectUpdate.create({ data: { projectId: project.id, authorId: manager.id, visibleToCustomer: true, ...u } });

  await db.projectMessage.create({ data: { projectId: project.id, authorId: manager.id, body: "سلام، نمونهٔ اول آمادهٔ بازرسی است. گزارش ابعادی تا فردا در پرتال بارگذاری می‌شود.", isInternal: false, createdAt: daysAgo(2) } });
  await db.projectMessage.create({ data: { projectId: project.id, authorId: expert.id, body: "یادداشت داخلی: هزینهٔ متریال ۸٪ از برآورد بیشتر شده.", isInternal: true, createdAt: daysAgo(2, 4) } });
  await db.projectFile.create({ data: { projectId: project.id, uploadedById: manager.id, file: "/files/turbine-drawing.pdf", originalName: "turbine-drawing.pdf", label: "نقشهٔ فنی نهایی", visibility: "CUSTOMER", version: 2, sizeBytes: 248000, createdAt: daysAgo(5) } });

  // ── درخواست‌ها + گردش کار ──
  // ۱) پروانه (مرتبط با پروژه، مرحلهٔ WON)
  const reqTurbine = await db.projectRequest.create({ data: { code: code("REQ", 1), customerId: customer.id, projectId: project.id, owner: manager.id, contactName: "علی رضایی", companyName: "شرکت آزمایشی", email: "ali@company.ir", phone: "09129876543", title: "ساخت پروانه توربین اینکونلی", serviceId: svc["inconel"], problem: "نیاز به ساخت پروانه با تلرانس ±۰٫۰۵ میلیمتر از اینکونل ۷۱۸", material: "اینکونل ۷۱۸", quantity: 1, stage: "WON", deadline: daysAhead(30), budgetEstimate: 250000000, lastContactAt: daysAgo(26) } });
  await db.workflowEvent.create({ data: { requestId: reqTurbine.id, actorName: "سیستم", kind: "CREATED", toStage: "NEW", message: "درخواست توسط مشتری ثبت شد.", customerVisible: true, createdAt: daysAgo(28) } });

  // ۲) درخواست «تماس گرفته شد» → روی میز کارشناس
  const reqA = await db.projectRequest.create({ data: { code: code("REQ", 2), customerId: customer.id, contactName: "مهندس کریمی", companyName: "صنایع پارس جنوب", email: "demo@company.ir", phone: "09121110011", title: "ساخت قطعهٔ نگهدارندهٔ سنسور", serviceId: svc["milling"], problem: "نیاز به ساخت ۲۰ عدد قطعهٔ نگهدارنده از آلومینیوم ۷۰۷۵ با تلرانس ±۰٫۰۵ میلی‌متر برای خط تولید.", material: "آلومینیوم ۷۰۷۵", quantity: 20, stage: "CONTACTED", createdAt: daysAgo(6), lastContactAt: daysAgo(5) } });
  await db.workflowEvent.create({ data: { requestId: reqA.id, actorName: "سیستم", kind: "CREATED", toStage: "NEW", message: "درخواست توسط مشتری ثبت شد.", customerVisible: true, createdAt: daysAgo(6) } });
  const itemA1 = await db.workItem.create({ data: { code: code("TSK", 1), title: "تماس اولیه و تکمیل اطلاعات درخواست", kind: "REQUEST", stage: "NEW", requestId: reqA.id, assigneeId: secretary.id, createdById: manager.id, priority: "HIGH", instructions: "تماس اولیه با مشتری و تأیید اطلاعات فنی.", status: "DONE", resultNote: "تماس گرفته شد؛ نقشهٔ قطعه دریافت و ابعاد تأیید شد.", openedAt: daysAgo(6), seenAt: daysAgo(6), answeredAt: daysAgo(5), closedAt: daysAgo(5) } });
  await db.workflowEvent.create({ data: { requestId: reqA.id, workItemId: itemA1.id, actorName: "سیستم", kind: "ASSIGNED", toAssigneeName: "منشی دفتر", createdAt: daysAgo(6) } });
  await db.workflowEvent.create({ data: { requestId: reqA.id, workItemId: itemA1.id, actorId: secretary.id, actorName: "منشی دفتر", actorRole: "SECRETARY", kind: "ANSWER", message: "تماس گرفته شد؛ نقشهٔ قطعه دریافت و ابعاد تأیید شد.", customerVisible: true, createdAt: daysAgo(5) } });
  await db.workflowEvent.create({ data: { requestId: reqA.id, actorId: secretary.id, actorName: "منشی دفتر", actorRole: "SECRETARY", kind: "STAGE", fromStage: "NEW", toStage: "CONTACTED", customerVisible: true, createdAt: daysAgo(5) } });
  const itemA2 = await db.workItem.create({ data: { code: code("TSK", 2), title: "بررسی قابلیت ساخت (DFM)", kind: "REQUEST", stage: "CONTACTED", requestId: reqA.id, assigneeId: expert.id, createdById: secretary.id, priority: "NORMAL", instructions: "بررسی قابلیت ساخت و ثبت یادداشت DFM.", status: "IN_PROGRESS", openedAt: daysAgo(5), seenAt: daysAgo(4) } });
  await db.workflowEvent.create({ data: { requestId: reqA.id, workItemId: itemA2.id, actorId: secretary.id, actorName: "منشی دفتر", actorRole: "SECRETARY", kind: "ASSIGNED", fromAssigneeName: "منشی دفتر", toAssigneeName: "کارشناس فنی", message: "بررسی قابلیت ساخت و ثبت یادداشت DFM.", createdAt: daysAgo(5) } });

  // ۳) درخواست «پیشنهاد ارسال شد» + درخواست پرداخت
  const reqB = await db.projectRequest.create({ data: { code: code("REQ", 3), customerId: customer.id, contactName: "خانم موسوی", companyName: "استودیو صنعتی آرتا", email: "demo@company.ir", phone: "09121110022", title: "نمونه‌سازی محفظهٔ الکترونیکی", serviceId: svc["3d-print"], problem: "ساخت ۵ نمونهٔ محفظهٔ الکترونیکی با پرینتر رزینی و پس‌پردازش رنگ؛ نیاز به مقاومت در برابر رطوبت.", material: "رزین مهندسی", quantity: 5, stage: "QUOTED", createdAt: daysAgo(11), lastContactAt: daysAgo(8) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, actorName: "سیستم", kind: "CREATED", toStage: "NEW", message: "درخواست توسط مشتری ثبت شد.", customerVisible: true, createdAt: daysAgo(11) } });
  const itemB1 = await db.workItem.create({ data: { code: code("TSK", 3), title: "تماس اولیه و تکمیل اطلاعات درخواست", kind: "REQUEST", stage: "NEW", requestId: reqB.id, assigneeId: secretary.id, createdById: manager.id, priority: "NORMAL", instructions: "تماس اولیه با مشتری.", status: "DONE", resultNote: "اطلاعات کامل شد؛ فایل STL دریافت شد.", openedAt: daysAgo(11), seenAt: daysAgo(11), answeredAt: daysAgo(10), closedAt: daysAgo(10) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, workItemId: itemB1.id, actorName: "سیستم", kind: "ASSIGNED", toAssigneeName: "منشی دفتر", createdAt: daysAgo(11) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, actorId: secretary.id, actorName: "منشی دفتر", actorRole: "SECRETARY", kind: "ANSWER", message: "اطلاعات کامل شد؛ فایل STL دریافت شد.", customerVisible: true, createdAt: daysAgo(10) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, actorId: secretary.id, actorName: "منشی دفتر", actorRole: "SECRETARY", kind: "STAGE", fromStage: "NEW", toStage: "DFM_REVIEW", customerVisible: true, createdAt: daysAgo(10) } });
  const itemB2 = await db.workItem.create({ data: { code: code("TSK", 4), title: "قیمت‌گذاری و ارسال پیشنهاد", kind: "REQUEST", stage: "DFM_REVIEW", requestId: reqB.id, assigneeId: manager.id, createdById: manager.id, priority: "HIGH", instructions: "قیمت‌گذاری و ارسال پیشنهاد به مشتری.", status: "DONE", resultNote: "پیشنهاد ۴۸ میلیون تومان اعلام شد.", openedAt: daysAgo(10), seenAt: daysAgo(9), answeredAt: daysAgo(8), closedAt: daysAgo(8) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, workItemId: itemB2.id, actorId: manager.id, actorName: "مدیر عملیات", actorRole: "MANAGER", kind: "STAGE", fromStage: "DFM_REVIEW", toStage: "QUOTED", customerVisible: true, createdAt: daysAgo(8) } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, workItemId: itemB2.id, actorId: manager.id, actorName: "مدیر عملیات", actorRole: "MANAGER", kind: "QUOTE", message: "زمان تحویل ۱۰ روز کاری. پرداخت ۵۰٪ پیش‌پرداخت.", payload: JSON.stringify({ amount: 48000000, valid_days: 7 }), customerVisible: true, createdAt: daysAgo(8) } });
  const payB = await db.payment.create({ data: { code: code("PAY", 1), requestId: reqB.id, customerId: customer.id, amount: 24000000, status: "PENDING", method: "GATEWAY", milestone: "پیش‌پرداخت مهندسی", description: "۵۰٪ پیش‌پرداخت شروع پروژه" } });
  await db.workflowEvent.create({ data: { requestId: reqB.id, paymentId: payB.id, actorId: manager.id, actorName: "مدیر عملیات", actorRole: "MANAGER", kind: "PAYMENT_REQUEST", message: "درخواست پرداخت پیش‌پرداخت برای مشتری صادر شد.", payload: JSON.stringify({ amount: 24000000, payment: payB.code, milestone: "پیش‌پرداخت مهندسی" }), customerVisible: true, createdAt: daysAgo(8) } });
  const itemB3 = await db.workItem.create({ data: { code: code("TSK", 5), title: `پیگیری پرداخت ${reqB.code}`, kind: "PAYMENT", stage: "QUOTED", requestId: reqB.id, paymentId: payB.id, assigneeId: manager.id, createdById: manager.id, priority: "NORMAL", instructions: "پس از پرداخت مشتری، بررسی و تأیید کنید.", status: "IN_PROGRESS", openedAt: daysAgo(8), seenAt: daysAgo(8) } });

  // ۴) کار دیرشده روی میز کارشناس
  const reqC = await db.projectRequest.create({ data: { code: code("REQ", 4), customerId: customer.id, contactName: "مهندس رحیمی", companyName: "تعمیرگاه صنعتی زاگرس", email: "demo@company.ir", phone: "09121110033", title: "ماشین‌کاری شفت پمپ", serviceId: svc["turning"], problem: "ماشین‌کاری ۳ عدد شفت پمپ از استیل ۳۱۶ با تلرانس ±۰٫۰۲ میلی‌متر و آبکاری کروم سخت.", material: "استیل ۳۱۶", quantity: 3, stage: "DFM_REVIEW", createdAt: daysAgo(14), lastContactAt: daysAgo(10) } });
  await db.workflowEvent.create({ data: { requestId: reqC.id, actorName: "سیستم", kind: "CREATED", toStage: "NEW", message: "درخواست توسط مشتری ثبت شد.", customerVisible: true, createdAt: daysAgo(14) } });
  const itemC1 = await db.workItem.create({ data: { code: code("TSK", 6), title: "بررسی قابلیت ساخت (DFM)", kind: "REQUEST", stage: "DFM_REVIEW", requestId: reqC.id, assigneeId: expert.id, createdById: manager.id, priority: "URGENT", instructions: "بررسی تلرانس و امکان آبکاری کروم سخت.", status: "OPEN", openedAt: daysAgo(9) } });
  await db.workflowEvent.create({ data: { requestId: reqC.id, workItemId: itemC1.id, actorId: manager.id, actorName: "مدیر عملیات", actorRole: "MANAGER", kind: "ASSIGNED", toAssigneeName: "کارشناس فنی", message: "بررسی تلرانس و امکان آبکاری کروم سخت.", createdAt: daysAgo(9) } });

  // ۵) کار بی‌صاحب در صف عمومی
  const reqD = await db.projectRequest.create({ data: { code: code("REQ", 5), contactName: "آقای صادقی", companyName: "", email: "sadeghi@example.ir", phone: "09121110044", title: "برش لیزر ورق گالوانیزه", serviceId: svc["sheet-metal"], problem: "برش لیزر ۵۰ عدد ورق گالوانیزه ۲ میلی‌متری طبق فایل DXF ارسالی؛ لبه‌ها بدون پلیسه باشد.", material: "ورق گالوانیزه ۲mm", quantity: 50, stage: "NEW", createdAt: daysAgo(1) } });
  await db.workflowEvent.create({ data: { requestId: reqD.id, actorName: "سیستم", kind: "CREATED", toStage: "NEW", message: "درخواست توسط مشتری ثبت شد.", customerVisible: true, createdAt: daysAgo(1) } });
  const itemD1 = await db.workItem.create({ data: { code: code("TSK", 7), title: "تماس اولیه و تکمیل اطلاعات درخواست", kind: "REQUEST", stage: "NEW", requestId: reqD.id, assigneeId: null, createdById: manager.id, priority: "HIGH", instructions: "تماس اولیه با مشتری، تأیید اطلاعات فنی و تکمیل پرونده.", status: "OPEN", openedAt: daysAgo(0, 20) } });

  // ── پیام‌های تماس و گرنت ──
  const teamFirst = await db.teamMember.findFirst({ where: { slug: "ahmad-mohammadi" } });
  await db.contactMessage.create({ data: { kind: "VISIT", name: "مهندس نوری", email: "nouri@example.com", phone: "09121234567", company: "صنایع پارس", subject: "درخواست بازدید از کارگاه", body: "برای بازدید تیم فنی از کارگاه، زمان پیشنهاد دهید.", status: "NEW", teamMemberId: teamFirst?.id } });
  await db.contactMessage.create({ data: { kind: "TECHNICAL", name: "فاطمه احمدی", email: "ahmadi@example.com", phone: "09351112233", subject: "استعلام قیمت ماشین‌کاری", body: "برای ۵۰۰ عدد قطعهٔ آلومینیومی استعلام قیمت می‌خواهم.", status: "READ" } });
  await db.grantRequest.create({ data: { code: code("GRT", 1), applicantName: "دکتر احمد محمدی", affiliation: "دانشگاه سیستان و بلوچستان", email: "mohammadi@example.ac.ir", phone: "09121119988", title: "حمایت پژوهشی پروژهٔ چاپ پودر فلز", researchArea: "ساخت افزودنی فلز", abstract: "درخواست حمایت برای خرید پودر اینکونل و اجرای آزمون‌های مکانیکی.", requiredSupport: "تأمین متریال و هزینهٔ آزمون", status: "REVIEWING" } });

  // ── سفارش‌های نمونه (برای پرتال و پیگیری — همهٔ وضعیت‌ها) ──
  async function makeOrder(idx: number, status: string, itemsSpec: { slug: string; qty: number }[], opts: { paid?: boolean; tracking?: string } = {}) {
    const items: { titleSnapshot: string; skuSnapshot: string; unitPrice: number; quantity: number; unit: string; lineTotal: number; productId: string | null; isDigital: boolean }[] = [];
    for (const it of itemsSpec) {
      const p = await db.product.findUnique({ where: { slug: it.slug } });
      if (!p) continue;
      items.push({ titleSnapshot: p.title, skuSnapshot: p.sku, unitPrice: p.price, quantity: it.qty, unit: p.unit, lineTotal: p.price * it.qty, productId: p.id, isDigital: p.kind === "DIGITAL" });
    }
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const shippingCost = 350000;
    const taxPercent = 10;
    const taxAmount = Math.round(((subtotal + shippingCost) * taxPercent) / 100);
    const total = subtotal + shippingCost + taxAmount;
    const createdAt = daysAgo(24 - idx * 3);
    const order = await db.order.create({ data: { code: code("ORD", idx), customerId: customer.id, userId: customerUser.id, status, buyerName: "مشتری نمونه", buyerPhone: "09121234567", buyerEmail: "customer@example.ir", buyerType: "LEGAL", companyName: "شرکت آزمایشی پارس", needsOfficialInvoice: true, shipProvince: "سیستان و بلوچستان", shipCity: "زاهدان", shipAddress: "پارک علم و فناوری، ساختمان فناوری‌های پیشرفته", shipPostalCode: "9813733666", freightMethod: "پست پیشتاز — قرنطینهٔ بسته", packagingProtocol: "بسته‌بندی ضدضربه دو لایه", subtotal, shippingCost, taxPercent, taxAmount, total, trackingNo: opts.tracking ?? "", shippedAt: ["SHIPPED", "DELIVERED"].includes(status) ? daysAgo(24 - idx * 3 - 1) : null, deliveredAt: status === "DELIVERED" ? daysAgo(24 - idx * 3 - 0.5) : null, createdAt, items: { create: items } } });

    // خط زمانی رویدادها — از ثبت تا وضعیت فعلی (همه قابل‌مشاهدهٔ مشتری)
    const flow: { stage: string; message: string; kind: string; actor: string }[] = [
      { stage: "PENDING_PAYMENT", message: "سفارش شما ثبت شد و در انتظار پرداخت آنلاین است.", kind: "CREATED", actor: "سیستم" },
    ];
    if (opts.paid) {
      flow.push({ stage: "PENDING_PAYMENT", message: "پرداخت با موفقیت انجام شد.", kind: "PAYMENT_PAID", actor: "درگاه پرداخت" });
    }
    if (["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(status)) {
      flow.push({ stage: "PAID", message: "پرداخت سفارش تأیید و ثبت شد.", kind: "STAGE", actor: "کارگاه روند" });
    }
    if (["PROCESSING", "SHIPPED", "DELIVERED"].includes(status)) {
      flow.push({ stage: "PROCESSING", message: "سفارش وارد صف آماده‌سازی کارگاه شد.", kind: "STAGE", actor: "کارگاه روند" });
    }
    if (["SHIPPED", "DELIVERED"].includes(status)) {
      flow.push({ stage: "SHIPPED", message: `سفارش به شرکت حمل تحویل شد. کد رهگیری مرسوله: ${opts.tracking ?? `RF${100000000 + idx}IR`}`, kind: "STAGE", actor: "کارگاه روند" });
    }
    if (status === "DELIVERED") {
      flow.push({ stage: "DELIVERED", message: "سفارش تحویل داده شد. از خرید شما سپاسگزاریم.", kind: "STAGE", actor: "کارگاه روند" });
    }
    if (status === "CANCELED") {
      flow.push({ stage: "CANCELED", message: "سفارش به درخواست مشتری لغو و مبلغ پرداختی بازگردانده شد.", kind: "STAGE", actor: "کارگاه روند" });
    }
    const span = Date.now() - createdAt.getTime();
    for (let i = 0; i < flow.length; i++) {
      const at = new Date(createdAt.getTime() + ((i + 1) / (flow.length + 1)) * span);
      await db.workflowEvent.create({ data: { orderId: order.id, actorName: flow[i].actor, actorRole: "", kind: flow[i].kind, fromStage: i === 0 ? "" : flow[i - 1].stage === "PENDING_PAYMENT" && flow[i].kind === "PAYMENT_PAID" ? "PENDING_PAYMENT" : flow[i - 1].stage, toStage: flow[i].stage, message: flow[i].message, customerVisible: true, createdAt: at } });
    }

    if (opts.paid) {
      await db.payment.create({ data: { code: code("PAY", idx + 10), orderId: order.id, customerId: customer.id, amount: total, status: "PAID", method: "GATEWAY", provider: "mock", referenceId: `MOCK-${Date.now() % 100000}`, cardMask: "6037-99**-**-4412", paidAt: daysAgo(24 - idx * 3, 2), description: "پرداخت سفارش فروشگاه", verificationCode: `RV-${100000 + idx}` } });
    }
    return order;
  }
  await makeOrder(1, "DELIVERED", [{ slug: "ti64-rod-20mm", qty: 2 }, { slug: "mill-cutter-6mm", qty: 3 }], { paid: true, tracking: "RF123456789IR" });
  await makeOrder(2, "SHIPPED", [{ slug: "al7075-plate-10mm", qty: 5 }], { paid: true, tracking: "RF987654321IR" });
  await makeOrder(3, "PROCESSING", [{ slug: "manifold-al7075", qty: 1 }, { slug: "spindle-er32-adapter", qty: 1 }], { paid: true });
  await makeOrder(4, "PAID", [{ slug: "ti64-rod-20mm", qty: 1 }], { paid: true });
  await makeOrder(5, "PENDING_PAYMENT", [{ slug: "mill-cutter-6mm", qty: 2 }, { slug: "al7075-plate-10mm", qty: 1 }]);
  await makeOrder(6, "CANCELED", [{ slug: "seal-gasket-set", qty: 2 }, { slug: "cad-flange-stl", qty: 1 }], { paid: true });

  // مالکیت درخواست‌ها روی کارتابل‌ها دقیق شد
  void itemA2; void itemB3; void itemC1; void itemD1;

  console.log("✔ seed کامل شد.");
  console.log("  حساب‌ها: admin/admin1234 · manager,expert,secretary,customer,aliabed/abed = ravand1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
