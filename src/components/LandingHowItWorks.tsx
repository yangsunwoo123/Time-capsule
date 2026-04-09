'use client'

import { motion } from 'framer-motion'
import { PenLine, Lock, Clock, Unlock } from 'lucide-react'

const steps = [
  {
    icon: PenLine,
    step: '01',
    title: '캡슐 만들기',
    description: '편지를 쓰고, 사진이나 영상을 업로드하세요. 미래의 나에게 전하고 싶은 모든 것을 담을 수 있어요.',
  },
  {
    icon: Lock,
    step: '02',
    title: '봉인하기',
    description: '개봉 날짜를 설정하면 캡슐이 AES-256 암호화로 봉인됩니다. 그 날이 오기 전까진 아무도 볼 수 없어요.',
  },
  {
    icon: Clock,
    step: '03',
    title: '기다리기',
    description: '설정한 날짜까지 시간이 흐릅니다. 캡슐은 안전하게 보관되고, 카운트다운이 진행됩니다.',
  },
  {
    icon: Unlock,
    step: '04',
    title: '개봉하기',
    description: '마침내 그 날이 왔습니다! 과거의 당신이 남긴 이야기를 확인하고, 굿즈로도 간직할 수 있어요.',
  },
]

export function LandingHowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            어떻게 <span className="text-gold-gradient">사용하나요?</span>
          </h2>
          <p className="text-white/50 text-lg">
            4단계로 간단하게 나만의 타임캡슐을 만들어보세요
          </p>
        </motion.div>

        {/* 타임라인 */}
        <div className="relative">
          {/* 연결선 */}
          <div className="absolute left-[28px] md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-purple-600/50 via-amber-500/30 to-transparent md:-translate-x-px hidden sm:block" />

          <div className="space-y-12">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className={`flex flex-col md:flex-row items-start md:items-center gap-6 ${
                  i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* 아이콘 (타임라인 노드) */}
                <div className="flex-shrink-0 relative z-10 mx-auto md:mx-0">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-purple-500/30 border-2 border-purple-400/30">
                    <step.icon className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* 내용 */}
                <div
                  className={`flex-1 glass-card rounded-2xl p-6 border border-white/5 ${
                    i % 2 === 0 ? 'md:mr-8' : 'md:ml-8'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-5xl font-serif font-bold text-white/10 leading-none">
                      {step.step}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-white/50 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
