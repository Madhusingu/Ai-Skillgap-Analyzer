import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Upload, Brain, BarChart3, FileText, Sparkles, Target, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
  { icon: Upload, title: 'Upload', desc: 'Upload your resume and job description in PDF, DOCX, or TXT format' },
  { icon: Brain, title: 'Extract', desc: 'AI extracts and categorizes skills from both documents' },
  { icon: BarChart3, title: 'Analyze', desc: 'Compare skills with similarity matching and gap detection' },
  { icon: FileText, title: 'Report', desc: 'Get actionable recommendations and export detailed reports' },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Target className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg font-['Space_Grotesk']">SkillGap AI</span>
          </div>
          <Link to="/analyze">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Analysis
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 font-['Space_Grotesk']">
            Bridge Your
            <span className="text-primary"> Skill Gap</span>
            <br />with AI Precision
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Upload your resume and a job description. Our AI extracts skills, identifies gaps, and recommends exactly what you need to learn.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/analyze">
              <Button size="lg" className="gap-2 text-base px-8">
                Start Analysis <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16"
        >
          {[
            { value: '50+', label: 'Skill Categories' },
            { value: '95%', label: 'Match Accuracy' },
            { value: '<10s', label: 'Analysis Time' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-primary font-['Space_Grotesk']">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* How it works */}
      <section className="bg-card border-y border-border/50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold font-['Space_Grotesk'] mb-3">How It Works</h2>
            <p className="text-muted-foreground">Four simple steps to your personalized skill gap report</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * i }}
                className="relative p-6 rounded-xl border border-border bg-background group hover:border-primary/30 transition-colors"
              >
                <div className="absolute -top-3 -left-1 text-5xl font-bold text-primary/10 font-['Space_Grotesk']">
                  {i + 1}
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <step.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2 font-['Space_Grotesk']">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Brain, title: 'Smart Extraction', desc: 'NLP-powered skill extraction categorizes technical, soft, and tool skills automatically.' },
            { icon: TrendingUp, title: 'Gap Analysis', desc: 'Visual similarity matrix and radar charts show exactly where you stand vs the job requirements.' },
            { icon: FileText, title: 'Export Reports', desc: 'Download comprehensive PDF or CSV reports with actionable upskilling recommendations.' },
          ].map((f) => (
            <div key={f.title} className="p-6 rounded-xl border border-border bg-card hover:shadow-lg transition-shadow">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-accent" />
              </div>
              <h3 className="font-semibold mb-2 font-['Space_Grotesk']">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          © 2026 SkillGap AI — AI-Powered Skill Gap Analyzer
        </div>
      </footer>
    </div>
  );
};

export default Index;
