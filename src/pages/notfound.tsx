"use client";

import { Section, LinkButton } from "@/components/site/ui";

export function NotFoundPage() {
  return (
    <Section kicker="خطای ۴۰۴" title="صفحه‌ای که دنبالش بودید اینجا نیست.">
      <p className="max-w-xl text-[14px] leading-[2] text-muted-foreground">
        نشانی اشتباه است یا صفحه جابه‌جا شده. از ناوبری بالا مسیر را ادامه دهید.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton to="/">بازگشت به خانه</LinkButton>
        <LinkButton to="/services" variant="outline">خدمات کارگاه</LinkButton>
      </div>
    </Section>
  );
}
