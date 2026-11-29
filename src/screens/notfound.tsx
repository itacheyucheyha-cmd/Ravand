"use client";

import { motion } from "framer-motion";
import { Section, LinkButton } from "@/components/site/ui";
import { Cog, ArrowLeft } from "@/components/site/icons";

export function NotFoundPage() {
  return (
    <Section className="overflow-hidden">
      <div className="relative mx-auto flex max-w-xl flex-col items-center py-8 text-center md:py-14">
        <div className="hero-glow-a -top-20 start-[-160px] h-80 w-80" aria-hidden="true" />
        <div className="hero-glow-b -bottom-16 end-[-140px] h-72 w-72" aria-hidden="true" />

        <motion.span
          initial={{ scale: 0.5, opacity: 0, rotate: -40 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 16 }}
          className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-subtle text-brand shadow-md"
        >
          <Cog size={30} />
        </motion.span>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="num relative mt-4 bg-gradient-to-l from-brand to-brand-2 bg-clip-text text-[104px] font-black leading-[1.2] text-transparent md:text-[140px]"
        >
          ۴۰۴
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <h1 className="text-[20px] font-extrabold text-heading md:text-[24px]">
            صفحه‌ای که دنبالش بودید اینجا نیست.
          </h1>
          <p className="mt-3 text-[14px] leading-[2] text-muted-foreground">
            نشانی اشتباه است یا صفحه جابه‌جا شده. از ناوبری بالا مسیر را ادامه دهید.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-8 flex flex-wrap justify-center gap-3"
        >
          <LinkButton to="/" className="!min-h-12 px-7 text-[14px]">
            بازگشت به خانه <ArrowLeft size={16} />
          </LinkButton>
          <LinkButton to="/services" variant="outline" className="!min-h-12 px-7 text-[14px]">
            خدمات تخصصی
          </LinkButton>
        </motion.div>
      </div>
    </Section>
  );
}
