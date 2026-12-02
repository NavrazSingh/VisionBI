import React from 'react';
import { motion } from 'framer-motion';
import { Activity, BarChart, MessageSquare, Zap, Shield, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const glowVariants = {
    initial: { opacity: 0.5, scale: 1 },
    animate: {
      opacity: [0.5, 0.8, 0.5],
      scale: [1, 1.05, 1],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#020617]/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Activity className="text-indigo-400" size={24} />
            </div>
            <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              VISION BI
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">How it works</a>
            <a href="#pricing" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/auth" className="px-6 py-2.5 rounded-full text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all transform hover:scale-105 active:scale-95">
              Log in
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 pt-32 pb-20 px-6">
        <motion.div 
          className="max-w-5xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8">
            <Star size={12} /> Powered by Next-Gen AI
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.1]">
            Your Data Now has a <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-cyan-400 to-indigo-400 bg-[length:200%_auto] animate-text-gradient">
              Human Voice.
            </span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Stop digging through spreadsheets. Ask your business data questions 
            naturally and get instant, visual insights spoken back to you.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/auth" className="group px-8 py-4 rounded-2xl bg-white text-black font-black flex items-center gap-2 hover:bg-indigo-50 transition-all transform hover:-translate-y-1">
              Start Building Free <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="https://github.com" className="px-8 py-4 rounded-2xl bg-slate-900 border border-white/10 text-white font-black flex items-center gap-2 hover:bg-slate-800 transition-all transform hover:-translate-y-1">
              <Activity size={20} /> Star on GitHub
            </a>
          </motion.div>

          {/* Hero Image / 3D Dashboard Mockup */}
          <motion.div 
            variants={itemVariants}
            className="mt-24 relative flex justify-center"
            style={{ perspective: '1200px' }}
          >
            {/* Background Glow */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[300px] bg-indigo-500/20 blur-[120px] -z-10 rounded-full"></div>
            
            {/* Main Tilted Mockup */}
            <motion.div 
              style={{ rotateX: 15, rotateY: -10 }}
              whileHover={{ rotateX: 5, rotateY: -2, scale: 1.02 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative rounded-3xl border border-white/20 bg-[#0F172A]/50 p-3 backdrop-blur-sm shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden max-w-4xl"
            >
               <img 
                 src="/dashboard-preview.png" 
                 alt="Talking BI Dashboard" 
                 className="rounded-2xl w-full h-auto opacity-90 hover:opacity-100 transition-opacity"
               />
               
               {/* Shine Effect Overlay */}
               <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none"></div>
            </motion.div>

            {/* Floating Decorative Elements */}
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-10 -right-4 lg:right-10 bg-slate-900/90 border border-indigo-500/30 p-4 rounded-2xl backdrop-blur-md shadow-xl hidden md:block"
            >
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                     <BarChart size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Real-time</p>
                    <p className="text-sm font-bold">Accuracy 99.8%</p>
                  </div>
               </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-6 -left-4 lg:left-10 bg-slate-900/90 border border-cyan-500/30 p-4 rounded-2xl backdrop-blur-md shadow-xl hidden md:block"
            >
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                     <Zap size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest">Latency</p>
                    <p className="text-sm font-bold">~120ms ping</p>
                  </div>
               </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-24 px-6 bg-[#020617]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Engineered for Intelligence</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Built with the modern stack to provide real-time analytical capabilities with zero friction.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="p-8 rounded-[2rem] bg-slate-900/30 border border-white/5 hover:border-indigo-500/30 hover:bg-slate-900/50 transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats / Interactive Section */}
      <section className="relative z-10 py-24 px-6 border-y border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
             <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-8">Transforming how you see numbers.</h2>
             <div className="space-y-6">
                {[
                  { title: "Conversation-First UI", desc: "No more complex filters. Just ask." },
                  { title: "Automated Insights", desc: "Our AI identifies patterns you might miss." },
                  { title: "Enterprise Security", desc: "Your data stays yours with top-tier encryption." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="mt-1 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0">
                      <Zap size={12} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{item.title}</h4>
                      <p className="text-slate-500 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
          <div className="relative">
             <div className="absolute inset-0 bg-cyan-500/10 blur-[80px] rounded-full"></div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4 pt-12">
                   <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-md">
                      <p className="text-4xl font-black text-white mb-1">99%</p>
                      <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Accuracy</p>
                   </div>
                   <div className="p-6 rounded-3xl bg-indigo-600 border border-indigo-400 shadow-[0_0_30px_rgba(79,70,229,0.3)]">
                      <p className="text-4xl font-black text-white mb-1">2ms</p>
                      <p className="text-xs text-white/60 uppercase font-bold tracking-widest">Latency</p>
                   </div>
                </div>
                <div className="space-y-4">
                   <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-md">
                      <p className="text-4xl font-black text-white mb-1">10k+</p>
                      <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Queries</p>
                   </div>
                   <div className="p-6 rounded-3xl bg-slate-800/40 border border-white/5 backdrop-blur-md">
                      <p className="text-4xl font-black text-white mb-1">24/7</p>
                      <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Support</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 pt-20 pb-10 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
               <div className="flex items-center gap-3 mb-6">
                <Activity className="text-indigo-400" size={28} />
                <span className="text-2xl font-black tracking-tighter">VISION BI</span>
              </div>
              <p className="text-slate-500 max-w-sm leading-relaxed">
                The world's first conversational business intelligence platform that talks back. 
                Optimized for high-growth teams and data-driven founders.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-sm text-slate-600">© 2026 Vision BI. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-slate-600 hover:text-white transition-colors"><Activity size={18}/></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const features = [
  {
    title: "Voice Response",
    description: "Get insights read aloud with natural-sounding AI voices, allowing you to multitask while staying informed.",
    icon: <MessageSquare size={24} />
  },
  {
    title: "Smart Visuals",
    description: "Our engine automatically chooses the best chart type for your data—Plotly, Bar charts, or Heatmaps.",
    icon: <BarChart size={24} />
  },
  {
    title: "Instant Processing",
    description: "Powered by Groq and advanced LLMs for sub-second responses even on complex data sets.",
    icon: <Zap size={24} />
  },
  {
    title: "Secure Auth",
    description: "Enterprise-grade security using Supabase, ensuring your sensitive business data is always protected.",
    icon: <Shield size={24} />
  },
  {
    title: "Context Aware",
    description: "The AI remembers your previous questions, allowing for deep, iterative data exploration.",
    icon: <Activity size={24} />
  },
  {
    title: "Export Ready",
    description: "One-click export to PDF or high-resolution images for sharing with your stakeholders.",
    icon: <Star size={24} />
  }
];

export default LandingPage;
