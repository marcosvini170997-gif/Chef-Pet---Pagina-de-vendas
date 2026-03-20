import { Check, Star, ShieldCheck, Clock, ArrowRight, Heart, ShoppingCart, Info, Gift, Award, Utensils, X, Image as ImageIcon, Loader2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { useState, useEffect } from 'react';

// Using the provided images as placeholders
const LOGO_IMG = "https://storage.googleapis.com/mle-sourcing-pjt.appspot.com/6688722718105600/1742489085523_3.png";
const EBOOK_COVER = "https://storage.googleapis.com/mle-sourcing-pjt.appspot.com/6688722718105600/1742489085523_1.png";
const CHEF_DOG = "https://storage.googleapis.com/mle-sourcing-pjt.appspot.com/6688722718105600/1742489085523_2.png";

const ImageGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleOpenKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateImage = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          },
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          setGeneratedImage(`data:image/png;base64,${base64Data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        setError("No se pudo generar la imagen. Inténtalo de nuevo.");
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setHasKey(false);
        setError("Por favor, selecciona tu clave de API de nuevo.");
      } else {
        setError("Ocurrió un error al generar la imagen.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="py-24 px-4 bg-stone-50 border-y border-stone-200">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 bg-chef-green/10 text-chef-green rounded-full text-xs font-black uppercase tracking-widest mb-6">
          <ImageIcon className="w-3 h-3" /> IA Creativa Chef Pet
        </div>
        <h2 className="text-3xl md:text-5xl font-bold mb-6 text-stone-900">Generador de Imágenes para tu Mascota</h2>
        <p className="text-lg text-stone-600 mb-10 max-w-2xl mx-auto">
          ¿Quieres ver cómo se vería tu mascota disfrutando de una comida natural? ¡Usa nuestra IA para crear imágenes personalizadas!
        </p>

        {!hasKey ? (
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-stone-200">
            <p className="text-stone-600 mb-6">Para usar esta función, necesitas conectar tu clave de API de Google AI Studio.</p>
            <button 
              onClick={handleOpenKey}
              className="bg-chef-green hover:bg-chef-green/90 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2 mx-auto"
            >
              Conectar Clave de API <ArrowRight className="w-5 h-5" />
            </button>
            <p className="mt-4 text-xs text-stone-400">
              Consulta la <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">documentación de facturación</a> para más detalles.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-4">
              <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej: Un perro feliz comiendo zanahorias frescas en un jardín..."
                className="flex-1 bg-white border-2 border-stone-200 rounded-2xl px-6 py-4 text-stone-900 focus:border-chef-green outline-none transition-all"
              />
              <button 
                onClick={generateImage}
                disabled={isGenerating || !prompt.trim()}
                className="bg-chef-green hover:bg-chef-green/90 disabled:opacity-50 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 min-w-[180px]"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                {isGenerating ? "Generando..." : "Generar Imagen"}
              </button>
            </div>

            {error && (
              <p className="text-red-500 font-medium bg-red-50 py-2 px-4 rounded-xl inline-block">{error}</p>
            )}

            <AnimatePresence mode="wait">
              {generatedImage && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="relative group"
                >
                  <img 
                    src={generatedImage} 
                    alt="Imagen generada" 
                    className="w-full max-w-md mx-auto rounded-[2.5rem] shadow-2xl border-4 border-white"
                  />
                  <a 
                    href={generatedImage} 
                    download="chef-pet-ia.png"
                    className="absolute bottom-4 right-1/2 translate-x-1/2 md:translate-x-0 md:right-4 bg-white/90 backdrop-blur-md text-stone-900 p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-sm font-bold"
                  >
                    <Download className="w-4 h-4" /> Descargar
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200">
    <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src={LOGO_IMG} alt="Chef Pet Logo" className="h-12 w-auto object-contain" referrerPolicy="no-referrer" />
        <div className="hidden sm:block">
          <p className="font-serif font-bold text-xl leading-none">
            <span className="text-chef-green">Chef</span> <span className="text-pet-orange">Pet</span>
          </p>
          <p className="text-[10px] uppercase tracking-tighter text-stone-500 font-bold">Alimentación Natural</p>
        </div>
      </div>
      <a 
        href="#pricing" 
        className="bg-chef-green hover:bg-chef-green/90 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-chef-green/20"
      >
        Acceder Ahora <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  </nav>
);

const Hero = () => (
  <section className="pt-32 pb-20 px-4 bg-warm-gradient overflow-hidden">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-2 mb-6">
          <span className="inline-block px-4 py-1 bg-chef-green/10 text-chef-green rounded-full text-xs font-black tracking-widest uppercase">
            Chef Pet
          </span>
          <div className="flex text-pet-orange">
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold leading-[1.1] mb-6 text-stone-900">
          Chef Pet – <span className="text-chef-green">Alimentación Natural</span> para Mascotas
        </h1>
        <p className="text-lg md:text-xl text-stone-600 mb-8 leading-relaxed max-w-xl">
          Descubre cómo preparar comidas naturales, saludables y balanceadas para tu perro o gato desde casa.
        </p>
        <p className="text-md text-stone-500 mb-8 leading-relaxed max-w-xl italic">
          Una guía completa que te enseña paso a paso a mejorar la alimentación de tu mascota usando ingredientes reales, sin químicos ni complicaciones.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <a 
            href="#pricing" 
            className="w-full sm:w-auto bg-pet-orange hover:bg-pet-orange/90 text-white px-10 py-5 rounded-2xl text-xl font-black transition-all transform hover:scale-105 shadow-xl shadow-pet-orange/30 flex items-center justify-center gap-3"
          >
            ACCEDE AHORA <ShoppingCart className="w-6 h-6" />
          </a>
        </div>
        
        <div className="mt-10 flex items-center gap-4 p-4 bg-white/50 rounded-2xl border border-white">
          <img src={CHEF_DOG} alt="Chef Dog" className="w-16 h-16 object-contain" referrerPolicy="no-referrer" />
          <div className="flex flex-col">
            <p className="text-sm text-stone-600 italic">Empieza hoy a transformar la alimentación de tu mascota.</p>
            <p className="text-[10px] font-bold text-chef-green uppercase tracking-widest mt-1 flex items-center gap-1">
              <ImageIcon className="w-3 h-3" /> ¡Prueba nuestro generador de imágenes con IA abajo!
            </p>
          </div>
        </div>
      </motion.div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative flex justify-center"
      >
        <div className="relative z-10 w-full max-w-md">
          <img 
            src={EBOOK_COVER} 
            alt="Chef Pet Ebook Cover" 
            className="w-full h-auto rounded-lg shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] transform -rotate-2 hover:rotate-0 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-3xl shadow-2xl z-20 border-4 border-chef-green/20">
            <p className="text-stone-400 text-sm line-through font-bold">Antes $33.00</p>
            <p className="text-pet-orange font-black text-4xl leading-none mt-1">$9.90 <span className="text-sm">USD</span></p>
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-chef-green/5 rounded-full blur-3xl -z-10"></div>
      </motion.div>
    </div>
  </section>
);

const Problem = () => (
  <section className="py-24 px-4 bg-white">
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold mb-6">La mayoría de los dueños ama a sus mascotas…</h2>
        <p className="text-xl text-stone-600">pero sin saberlo, les están dando alimentos que pueden perjudicar su salud.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 mb-16">
        <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100">
          <h3 className="text-xl font-bold mb-6 text-red-600">Muchos productos comerciales contienen:</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <X className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Conservantes artificiales</span>
            </li>
            <li className="flex items-start gap-3">
              <X className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Ingredientes de baja calidad</span>
            </li>
            <li className="flex items-start gap-3">
              <X className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Sustancias que afectan el organismo con el tiempo</span>
            </li>
          </ul>
        </div>
        <div className="bg-stone-50 p-10 rounded-[2.5rem] border border-stone-100">
          <h3 className="text-xl font-bold mb-6 text-red-600">Esto puede causar:</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <Info className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Problemas digestivos</span>
            </li>
            <li className="flex items-start gap-3">
              <Info className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Alergias constantes</span>
            </li>
            <li className="flex items-start gap-3">
              <Info className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Falta de energía y caída de pelo</span>
            </li>
            <li className="flex items-start gap-3">
              <Info className="w-6 h-6 text-red-500 shrink-0 mt-1" />
              <span className="text-stone-700 font-medium">Enfermedades a largo plazo</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="mt-16 p-8 bg-stone-900 rounded-[3rem] text-white text-center relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-xl md:text-2xl leading-relaxed mb-4">
            Tu mascota depende totalmente de lo que tú decides darle.
          </p>
          <p className="text-xl md:text-2xl leading-relaxed">
            Aquí es donde entra: <span className="text-chef-green font-bold">"Chef Pet – Alimentación Natural para Mascotas"</span><br/>
            Un ebook práctico y completo que te enseña cómo alimentar correctamente a tu mascota con comida natural.
          </p>
        </div>
      </div>
    </div>
  </section>
);

const Benefits = () => (
  <section className="py-24 px-4 bg-stone-50">
    <div className="max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div className="order-2 lg:order-1">
          <img src={CHEF_DOG} alt="Chef Dog Benefits" className="w-full max-w-sm mx-auto drop-shadow-2xl" referrerPolicy="no-referrer" />
        </div>
        <div className="order-1 lg:order-2">
          <span className="text-chef-green font-black uppercase tracking-widest text-sm">Beneficios</span>
          <h2 className="text-3xl md:text-5xl font-bold mt-4 mb-8">Con el libro Chef Pet, podrás:</h2>
          <div className="grid sm:grid-cols-1 gap-4">
            {[
              "Mejorar la salud general de tu mascota",
              "Aumentar su energía y vitalidad",
              "Fortalecer su sistema inmunológico",
              "Mejorar el brillo del pelaje",
              "Reducir problemas digestivos",
              "Darle una vida más larga y saludable ❤️"
            ].map((benefit, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl shadow-sm flex items-center gap-4 border-l-4 border-chef-green">
                <div className="bg-chef-green/10 p-1.5 rounded-full">
                  <Check className="w-5 h-5 text-chef-green" />
                </div>
                <p className="font-bold text-stone-800">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

const WhatIsInside = () => (
  <section className="py-24 px-4 bg-white">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold mb-4">Dentro de Chef Pet encontrarás:</h2>
        <p className="text-stone-500 text-lg">Todo explicado de forma simple, directa y práctica.</p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { icon: <Utensils className="w-8 h-8" />, title: "Recetas Naturales", desc: "Para perros y gatos con ingredientes reales." },
          { icon: <ShieldCheck className="w-8 h-8" />, title: "Guía de Ingredientes", desc: "Alimentos recomendados y prohibidos." },
          { icon: <Clock className="w-8 h-8" />, title: "Paso a Paso", desc: "Guías prácticas fáciles de seguir." },
          { icon: <Award className="w-8 h-8" />, title: "Recetas Rápidas", desc: "Opciones para el día a día sin complicaciones." }
        ].map((item, i) => (
          <div key={i} className="p-8 bg-stone-50 rounded-[2.5rem] border border-stone-100 hover:border-chef-green/30 transition-colors">
            <div className="w-16 h-16 bg-chef-green text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-chef-green/20">
              {item.icon}
            </div>
            <h3 className="text-xl font-black mb-2">{item.title}</h3>
            <p className="text-stone-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Bonuses = () => (
  <section className="py-24 px-4 bg-forest-dark text-white overflow-hidden relative">
    <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
      <div className="absolute top-10 left-10 w-64 h-64 bg-chef-green rounded-full blur-[100px]"></div>
      <div className="absolute bottom-10 right-10 w-64 h-64 bg-pet-orange rounded-full blur-[100px]"></div>
    </div>
    
    <div className="max-w-7xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <span className="bg-pet-orange text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">Oferta Exclusiva</span>
        <h2 className="text-3xl md:text-5xl font-bold mt-6">Bonos Exclusivos (Solo Hoy) 🎁</h2>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white/10 backdrop-blur-md p-10 rounded-[3rem] border border-white/10 relative group hover:bg-white/15 transition-all">
          <div className="absolute -top-4 -right-4 bg-pet-orange text-white px-6 py-2 rounded-full font-black text-sm shadow-xl rotate-3">GRATIS</div>
          <Gift className="w-14 h-14 text-pet-orange mb-8" />
          <h3 className="text-2xl font-bold mb-4 text-chef-green">Bono 1: Snacks rápidos en 5 minutos</h3>
          <p className="text-stone-300 text-lg mb-6 leading-relaxed">Aprende a preparar snacks saludables y deliciosos en pocos minutos.</p>
          <ul className="space-y-2 mb-8 text-stone-300">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Perfecto para premios</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Ingredientes simples</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Preparación rápida</li>
          </ul>
          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <span className="text-stone-400 line-through font-bold">Valor: $15.00</span>
            <span className="text-chef-green font-black text-xl">¡HOY GRATIS!</span>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md p-10 rounded-[3rem] border border-white/10 relative group hover:bg-white/15 transition-all">
          <div className="absolute -top-4 -right-4 bg-pet-orange text-white px-6 py-2 rounded-full font-black text-sm shadow-xl rotate-3">GRATIS</div>
          <Gift className="w-14 h-14 text-pet-orange mb-8" />
          <h3 className="text-2xl font-bold mb-4 text-chef-green">Bono 2: Plan semanal listo para usar</h3>
          <p className="text-stone-300 text-lg mb-6 leading-relaxed">Un sistema completo para organizar la alimentación de tu mascota.</p>
          <ul className="space-y-2 mb-8 text-stone-300">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Menú semanal estructurado</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Fácil de seguir</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-chef-green" /> Alimentación equilibrada</li>
          </ul>
          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <span className="text-stone-400 line-through font-bold">Valor: $20.00</span>
            <span className="text-chef-green font-black text-xl">¡HOY GRATIS!</span>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Pricing = () => (
  <section id="pricing" className="py-32 px-4 bg-warm-gradient">
    <div className="max-w-4xl mx-auto text-center">
      <div className="mb-12">
        <h2 className="text-4xl md:text-6xl font-black mb-6 text-stone-900">¡Empieza Hoy Mismo!</h2>
        <p className="text-xl text-stone-600 font-serif italic">Esta oferta es por tiempo limitado. No te quedes atrás.</p>
      </div>
      
      <div className="bg-white text-stone-900 rounded-[4rem] p-8 md:p-16 shadow-[0_48px_96px_-12px_rgba(0,0,0,0.15)] relative border-8 border-chef-green/5">
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-chef-green text-white px-8 py-3 rounded-full font-black shadow-2xl flex items-center gap-3 whitespace-nowrap">
          <Clock className="w-5 h-5 animate-pulse" /> OFERTA POR TIEMPO LIMITADO
        </div>
        
        <div className="grid md:grid-cols-2 gap-16 items-center text-left">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-chef-green/10 rounded-full flex items-center justify-center shrink-0">
                <Check className="w-6 h-6 text-chef-green" />
              </div>
              <p className="font-bold text-lg">Chef Pet – Alimentación Natural <span className="text-stone-400 font-normal">($25)</span></p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-chef-green/10 rounded-full flex items-center justify-center shrink-0">
                <Check className="w-6 h-6 text-chef-green" />
              </div>
              <p className="font-bold text-lg">Bono 1: Snacks en 5 min <span className="text-stone-400 font-normal">($15)</span></p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-chef-green/10 rounded-full flex items-center justify-center shrink-0">
                <Check className="w-6 h-6 text-chef-green" />
              </div>
              <p className="font-bold text-lg">Bono 2: Plan Semanal <span className="text-stone-400 font-normal">($20)</span></p>
            </div>
            <div className="p-4 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
              <p className="text-sm font-bold text-stone-500 uppercase tracking-widest mb-1">Valor Total:</p>
              <p className="text-2xl font-black text-stone-400 line-through">$60.00 USD</p>
            </div>
          </div>
          
          <div className="text-center md:text-right">
            <p className="text-chef-green font-black text-sm uppercase tracking-widest mb-2">Hoy solo pagas:</p>
            <div className="flex items-baseline justify-center md:justify-end gap-2 mb-8">
              <span className="text-7xl md:text-8xl font-black text-stone-900 tracking-tighter">$9.90</span>
              <span className="text-xl font-black text-stone-500">USD</span>
            </div>
            <button className="w-full bg-pet-orange hover:bg-pet-orange/90 text-white py-6 rounded-[2rem] text-2xl font-black transition-all shadow-2xl shadow-pet-orange/40 flex items-center justify-center gap-4 group">
              ACCEDE AHORA <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
            </button>
            <div className="mt-6 flex items-center justify-center md:justify-end gap-4 text-stone-400">
              <div className="flex items-center gap-1 text-xs font-bold uppercase">
                <ShieldCheck className="w-4 h-4 text-chef-green" /> Pago Único. Sin mensualidades.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Guarantee = () => (
  <section className="py-24 px-4 bg-white">
    <div className="max-w-5xl mx-auto bg-stone-50 rounded-[4rem] p-10 md:p-20 border border-stone-100 flex flex-col md:flex-row items-center gap-16 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-2 h-full bg-chef-green"></div>
      <div className="w-56 h-56 shrink-0 relative">
        <div className="absolute inset-0 bg-chef-green/10 rounded-full animate-ping opacity-20"></div>
        <img 
          src="https://cdn-icons-png.flaticon.com/512/3514/3514491.png" 
          alt="Guarantee Seal" 
          className="w-full h-full object-contain relative z-10"
          referrerPolicy="no-referrer"
        />
      </div>
      <div>
        <h2 className="text-3xl md:text-4xl font-bold mb-6">Tu compra está protegida</h2>
        <p className="text-stone-600 text-xl leading-relaxed font-serif italic">
          "Si no estás satisfecho, puedes solicitar reembolso. Sin riesgo."
        </p>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-16 px-4 bg-stone-900 text-white">
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-10 mb-12">
        <div className="flex items-center gap-4">
          <img src={LOGO_IMG} alt="Chef Pet Footer" className="h-14 brightness-0 invert" referrerPolicy="no-referrer" />
          <div>
            <p className="font-serif font-bold text-2xl leading-none">Chef Pet</p>
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">Alimentación Natural</p>
          </div>
        </div>
        <div className="flex gap-8 text-stone-400 font-bold text-sm uppercase tracking-widest">
          <a href="#" className="hover:text-chef-green transition-colors">Privacidad</a>
          <a href="#" className="hover:text-chef-green transition-colors">Términos</a>
          <a href="#" className="hover:text-chef-green transition-colors">Contacto</a>
        </div>
      </div>
      <div className="pt-12 border-t border-white/5 text-center text-stone-600 text-sm">
        © 2026 Chef Pet - Alimentación Natural para Mascotas. Todos los derechos reservados.
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <div className="min-h-screen selection:bg-chef-green selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <Benefits />
        <WhatIsInside />
        <ImageGenerator />
        <Bonuses />
        <Pricing />
        <Guarantee />
        
        <section className="py-24 px-4 bg-chef-green text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
             <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-[120px] -mr-48 -mt-48"></div>
          </div>
          <div className="max-w-4xl mx-auto relative z-10">
            <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">Tu mascota confía en ti…</h2>
            <p className="text-2xl mb-12 opacity-90 font-serif italic">Dale lo mejor. Haz el cambio hoy con: Chef Pet – Alimentación Natural para Mascotas</p>
            <a 
              href="#pricing" 
              className="inline-block bg-white text-chef-green px-12 py-6 rounded-[2rem] text-2xl font-black hover:bg-stone-100 transition-all shadow-2xl transform hover:-translate-y-1"
            >
              ACCEDE AHORA
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
