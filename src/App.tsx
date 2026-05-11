import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Lock, Phone, Mail, MapPin, CheckCircle2, ChevronRight, Menu, X, ArrowRight, Instagram, Facebook } from 'lucide-react';
import { db } from './lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDocFromServer } from 'firebase/firestore';
import { cn } from './lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

// Form Schema
const inquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  message: z.string().min(10, 'Please provide some details about your inquiry'),
});

type InquiryForm = z.infer<typeof inquirySchema>;

const LOGO_URL = "https://media-cpt1-1.cdn.whatsapp.net/v/t61.24694-24/687986359_2498683610593261_7210874484819674400_n.jpg?ccb=11-4&oh=01_Q5Aa4gFL-1hcgAfrNe2BMD9LmqU2yq8oLtqXK5FpU6-R5ZndMA&oe=6A0F1036&_nc_sid=5e03e0&_nc_cat=108";

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<InquiryForm>({
    resolver: zodResolver(inquirySchema),
  });

  // Test Firebase connection on mount
  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        console.log("Firebase connection test (expected fail if no doc):", error);
      }
    };
    testConnection();
  }, []);

  const onSubmit = async (data: InquiryForm) => {
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        ...data,
        status: 'new',
        createdAt: serverTimestamp(),
      });

      // Construct WhatsApp message
      const phoneNumber = '27716600638'; // Luke Brown's number
      const text = encodeURIComponent(
        `Hi! I am interested in the service.\n\n` +
        `*Name:* ${data.name}\n` +
        `*Phone:* ${data.phone}\n` +
        `${data.email ? `*Email:* ${data.email}\n` : ''}` +
        `*Inquiry Details:* ${data.message}`
      );
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${text}`;

      setIsSubmitted(true);
      reset();
      
      // Open WhatsApp in a new tab
      window.open(whatsappUrl, '_blank');
      
      setTimeout(() => setIsSubmitted(false), 5000);
    } catch (error) {
      console.error("Submission error:", error);
      alert("Something went wrong. Please try again or call us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Services', href: '#services' },
    { name: 'About', href: '#about' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="Southside Pty Logo" className="h-10 w-10 md:h-12 md:w-12 rounded-lg shadow-sm" referrerPolicy="no-referrer" />
              <span className="font-display font-bold text-xl md:text-2xl tracking-tighter text-brand-primary">
                SOUTHSIDE <span className="text-brand-safety">PTY</span>
              </span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              {navLinks.map((link) => (
                <a key={link.name} href={link.href} className="text-gray-600 hover:text-brand-safety transition-colors">
                  {link.name}
                </a>
              ))}
              <a 
                href="#contact" 
                className="bg-brand-primary text-white px-5 py-2.5 rounded-full hover:bg-brand-safety transition-all shadow-lg shadow-black/5 flex items-center gap-2"
              >
                Get a Quote <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Mobile Nav Toggle */}
            <button 
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        
        {/* Mobile menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden bg-white border-b border-gray-100 absolute top-full left-0 w-full shadow-xl"
            >
              <div className="px-4 pt-2 pb-6 space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-4 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg hover:text-brand-safety"
                  >
                    {link.name}
                  </a>
                ))}
                <div className="pt-4 px-3">
                  <a 
                    href="#contact"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full inline-flex justify-center items-center bg-brand-primary text-white px-5 py-3 rounded-lg font-medium"
                  >
                    Get a Quote
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-grow pt-16">
        {/* Hero Section */}
        <section id="home" className="relative h-[85vh] md:h-[90vh] flex items-center overflow-hidden bg-[#0A0A0A]">
          <div className="absolute inset-0 z-0">
             <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
             {/* Abstract safety net background feel */}
             <div className="absolute inset-0 opacity-20" style={{
               backgroundImage: `radial-gradient(circle at 2px 2px, #3b82f6 1px, transparent 0)`,
               backgroundSize: '40px 40px'
             }} />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-safety/10 text-brand-safety border border-brand-safety/20 mb-6 font-medium text-xs md:text-sm">
                <Shield className="w-4 h-4" /> Trusted Southside Security Solutions
              </div>
              <h1 className="text-4xl md:text-7xl font-bold text-white leading-[1.1] mb-6">
                Your Home's <span className="text-brand-safety italic">Safety Net</span> Standard.
              </h1>
              <p className="text-lg md:text-xl text-gray-300 mb-10 leading-relaxed font-light">
                Premium burglar bars and home safety solutions crafted for modern living. 
                Strength that feels like a natural part of your home.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href="#contact" 
                  className="bg-brand-safety text-white px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-2xl shadow-brand-safety/20"
                >
                  Request a Free Quote <ArrowRight className="w-5 h-5" />
                </a>
                <a 
                  href="#services" 
                  className="bg-white/10 text-white backdrop-blur-sm border border-white/20 px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all flex items-center justify-center"
                >
                  Our Solutions
                </a>
              </div>
            </motion.div>
          </div>

          {/* Social Proof floating bar */}
          <div className="absolute bottom-0 left-0 w-full bg-white/5 backdrop-blur-xl border-t border-white/10 py-6 overflow-hidden hidden md:block">
            <div className="max-w-7xl mx-auto px-8 flex justify-between items-center text-white/50 text-xs font-mono tracking-widest uppercase">
              <div className="flex items-center gap-4"><CheckCircle2 className="w-4 h-4 text-brand-safety" /> CUSTOM FIT INSTALLATION</div>
              <div className="flex items-center gap-4"><CheckCircle2 className="w-4 h-4 text-brand-safety" /> HIGH-GRADE STEEL</div>
              <div className="flex items-center gap-4"><CheckCircle2 className="w-4 h-4 text-brand-safety" /> ARCHITECTURAL FINISH</div>
              <div className="flex items-center gap-4"><CheckCircle2 className="w-4 h-4 text-brand-safety" /> LUKE BROWN EXPERTISE</div>
            </div>
          </div>
        </section>

        {/* Features / Services */}
        <section id="services" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-sm font-bold text-brand-safety uppercase tracking-widest mb-3">Our Expertise</h2>
              <h3 className="text-3xl md:text-5xl font-bold mb-6">Modern Security for Modern Homes</h3>
              <p className="text-gray-500 text-lg">We don't just add bars; we integrate safety into your architecture with premium materials and professional installation.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  icon: <Lock className="w-8 h-8" />, 
                  title: "Burglar Bars", 
                  desc: "Custom-made steel bars designed to withstand extreme force while maintaining a sleek, modern profile."
                },
                { 
                  icon: <Shield className="w-8 h-8" />, 
                  title: "Security Gates", 
                  desc: "Slam-lock gates for doors and patios. Heavy-duty protection for your primary entry points."
                },
                { 
                  icon: <MapPin className="w-8 h-8" />, 
                  title: "Safety Audits", 
                  desc: "Expert evaluation of your home's weak points by Luke Brown, identifying vulnerabilities before they're exploited."
                }
              ].map((service, index) => (
                <motion.div 
                  key={index}
                  whileHover={{ y: -10 }}
                  className="p-8 rounded-3xl bg-gray-50 border border-gray-100 transition-all hover:shadow-2xl hover:shadow-black/5"
                >
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm text-brand-safety">
                    {service.icon}
                  </div>
                  <h4 className="text-2xl font-bold mb-4">{service.title}</h4>
                  <p className="text-gray-600 leading-relaxed mb-6">{service.desc}</p>
                  <a href="#contact" className="text-brand-safety font-bold inline-flex items-center gap-2 hover:gap-3 transition-all">
                    Inquire Now <ChevronRight className="w-4 h-4" />
                  </a>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* About / Owner Section */}
        <section id="about" className="py-24 bg-brand-primary text-white overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-sm font-bold text-brand-safety uppercase tracking-widest mb-3">The People Behind</h2>
                <h3 className="text-3xl md:text-5xl font-bold mb-8 italic">Meet Luke Brown</h3>
                <p className="text-gray-400 text-lg leading-relaxed mb-8">
                  Southside Pty is driven by a commitment to community safety. Founded by Luke Brown, we specialize in 
                  residential security that doesn't compromise on aesthetics. With years of experience in the 
                  Southside area, we understand the specific security needs of our neighbors.
                </p>
                <ul className="space-y-4 mb-10">
                  <li className="flex items-center gap-3 text-white/80">
                    <CheckCircle2 className="w-5 h-5 text-brand-safety" /> Local Southside business & owner-managed
                  </li>
                  <li className="flex items-center gap-3 text-white/80">
                    <CheckCircle2 className="w-5 h-5 text-brand-safety" /> Directly accountable for every installation
                  </li>
                  <li className="flex items-center gap-3 text-white/80">
                    <CheckCircle2 className="w-5 h-5 text-brand-safety" /> Premium grade materials only
                  </li>
                </ul>
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xs text-white/40 uppercase mb-1">Owner Contact</p>
                    <p className="text-xl font-bold">071 660 0638</p>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-[3rem] bg-gray-900 border border-white/10 overflow-hidden relative">
                   {/* Placeholder for owner image or workshop photo */}
                   <div className="absolute inset-0 flex items-center justify-center">
                      <Shield className="w-24 h-24 text-white/10" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <div className="absolute bottom-8 left-8">
                        <p className="text-2xl font-bold">SOUTHSIDE PTY</p>
                        <p className="text-brand-safety font-medium italic">Safety you can see and feel.</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact / Inquiry Form */}
        <section id="contact" className="py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-black/5 overflow-hidden flex flex-col md:flex-row">
              <div className="md:w-1/3 bg-brand-safety p-12 text-white flex flex-col justify-between">
                <div>
                  <h3 className="text-4xl font-bold mb-6">Let's Secure Your Home.</h3>
                  <p className="text-white/80 mb-12">Complete the form and Luke Brown will personally get back to you with a tailored assessment.</p>
                  
                  <div className="space-y-8">
                    <div className="flex items-start gap-4">
                      <Phone className="w-6 h-6 shrink-0" />
                      <div>
                        <p className="text-sm text-white/60 mb-1 font-mono uppercase">Call Us</p>
                        <p className="text-xl font-bold">071 660 0638</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-12">
                  <div className="flex gap-4">
                    <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                      <Facebook className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="md:w-2/3 p-12">
                <AnimatePresence mode="wait">
                  {isSubmitted ? (
                    <motion.div 
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center p-8"
                    >
                      <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-10 h-10" />
                      </div>
                      <h4 className="text-3xl font-bold mb-4">Inquiry Received</h4>
                      <p className="text-gray-500 mb-8 max-w-sm">Thank you for reaching out. We will contact you shortly to schedule an assessment.</p>
                      <button 
                        onClick={() => setIsSubmitted(false)}
                        className="text-brand-safety font-bold underline underline-offset-4"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form 
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onSubmit={handleSubmit(onSubmit)} 
                      className="space-y-6"
                    >
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-bold mb-2 uppercase tracking-wide">Full Name *</label>
                          <input 
                            {...register('name')}
                            className={cn(
                              "w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-brand-safety outline-none transition-all",
                              errors.name && "border-red-500 ring-1 ring-red-500"
                            )}
                            placeholder="John Doe"
                          />
                          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-bold mb-2 uppercase tracking-wide">Phone Number *</label>
                          <input 
                            {...register('phone')}
                            className={cn(
                              "w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-brand-safety outline-none transition-all",
                              errors.phone && "border-red-500 ring-1 ring-red-500"
                            )}
                            placeholder="071 000 0000"
                          />
                          {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-bold mb-2 uppercase tracking-wide">Email</label>
                        <input 
                          {...register('email')}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-brand-safety outline-none transition-all"
                          placeholder="your@email.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold mb-2 uppercase tracking-wide">Tell us about your needs *</label>
                        <textarea 
                          {...register('message')}
                          rows={4}
                          className={cn(
                            "w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-brand-safety outline-none transition-all resize-none",
                            errors.message && "border-red-500 ring-1 ring-red-500"
                          )}
                          placeholder="How can we help? (e.g. burglar bars for kitchen windows)"
                        />
                        {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>}
                      </div>

                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-brand-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-safety transition-all shadow-xl shadow-black/5 disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        {isSubmitting ? "Sending..." : "Secure My Inquiry"}
                      </button>
                      <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">Luke Brown will personally handle your request</p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0A0A0A] text-white py-12 md:py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <img src={LOGO_URL} alt="Southside Pty Logo" className="h-8 w-8 md:h-10 md:w-10 rounded-lg filter grayscale opacity-80" referrerPolicy="no-referrer" />
                <span className="font-display font-bold text-xl tracking-tighter">
                  SOUTHSIDE <span className="text-brand-safety">PTY</span>
                </span>
              </div>
              <p className="text-gray-500 max-w-sm mb-8">
                Providing premium home safety solutions and high-quality burglar bars across the Southside. 
                Modern protection for the things you value most.
              </p>
            </div>
            
            <div>
              <h5 className="font-bold mb-6 uppercase tracking-widest text-xs text-white/40">Navigation</h5>
              <ul className="space-y-4 text-gray-500">
                {navLinks.map(l => <li key={l.name}><a href={l.href} className="hover:text-brand-safety transition-colors">{l.name}</a></li>)}
              </ul>
            </div>

            <div>
              <h5 className="font-bold mb-6 uppercase tracking-widest text-xs text-white/40">Direct Contact</h5>
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-gray-500">
                  <Phone className="w-5 h-5 text-brand-safety" />
                  <span>071 660 0638</span>
                </div>
                <div className="flex items-center gap-3 text-gray-500">
                  <Mail className="w-5 h-5 text-brand-safety" />
                  <span>inquiry@southsidepty.co.za</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-600">
            <p>&copy; {new Date().getFullYear()} Southside Pty. All rights reserved.</p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <motion.a
        href="https://wa.me/27716600638?text=Hi%21%20I%20am%20interested%20in%20your%20services."
        target="_blank"
        rel="noopener noreferrer"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        className="fixed bottom-8 right-8 z-[60] bg-[#25D366] text-white p-4 rounded-full shadow-2xl shadow-green-500/20 flex items-center justify-center group"
      >
        <Phone className="w-6 h-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-3 transition-all duration-300 font-bold whitespace-nowrap">
          WhatsApp Us
        </span>
      </motion.a>
    </div>
  );
}
