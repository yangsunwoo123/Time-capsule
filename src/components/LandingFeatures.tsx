'use client'

import { motion } from 'framer-motion'
import { Shield, Clock, Image, FileText, Lock, Globe } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'AES-256 암호화',
    description: '군사급 암호화로 설정한 날짜 전까지는 그 누구도 내용을 볼 수 없습니다.',
    color: 'from-purple-600 to-violet-600',
    glow: 'rgba(124, 58, 237, 0.3)',
  },
  {
    icon: Clock,
    title: '타임락 기술',
    description: '1일부터 100년까지 원하는 날짜에 자동으로 봉인이 해제됩니다.',
    color: 'from-amber-500 to-orange-500',
    glow: 'rgba(245, 158, 11, 0.3)',
  },
  {
    icon: Image,
    title: '멀티미디어 저장',
    description: '사진, 영상, 음성 메시지까지 다양한 형태의 추억을 저장하세요.',
    color: 'from-pink-600 to-rose-600',
    glow: 'rgba(219, 39, 119, 0.3)',
  },
  {
    icon: FileText,
    title: '편지 작성',
    description: '미래의 나에게, 혹은 사랑하는 사람에게 전하고 싶은 이야기를 적어보세요.',
    color: 'from-teal-600 to-cyan-600',
    glow: 'rgba(20, 184, 166, 0.3)',
  },
  {
    icon: Lock,
    title: '완전한 프라이버시',
    description: '비공개 캡슐은 오직 당신만 열어볼 수 있습니다. 공개 여부를 선택하세요.',
    color: 'from-indigo-600 to-blue-600',
    glow: 'rgba(99, 102, 241, 0.3)',
  },
  {
    icon: Globe,
    title: '공개 캡슐 탐험',
    description: '다른 사람들이 공개한 캡슐을 통해 그들의 이야기를 함께 나눠보세요.',
    color: 'from-emerald-600 to-green-600',
    glow: 'rgba(16, 185, 129, 0.3)',
  },
]

export function LandingFeatures() {
  return (
    <section id="features" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            <span className="text-gold-gradient">특별한 기능들</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            단순한 저장이 아닌, 시간을 담는 특별한 경험을 제공합니다
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -5 }}
              className="glass-card rounded-2xl p-6 border border-white/5 hover:border-white/10 transition-all duration-300 group"
              style={{
                boxShadow: `0 0 0 0 ${feature.glow}`,
              }}
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2 group-hover:text-amber-300 transition-colors">
                {feature.title}
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
