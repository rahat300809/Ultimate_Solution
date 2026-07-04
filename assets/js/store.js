/**
 * TajBi — Central Data Store v2.0
 * No emojis. Uses iconId strings for SVG rendering.
 * Professional service images via Unsplash.
 */

const Store = (() => {
  const PREFIX = 'tajbi_';
  const ADMIN_PASS = 'admin123';

  const get = key => { try { return JSON.parse(localStorage.getItem(PREFIX + key)) ?? null; } catch { return null; } };
  const set = (key, val) => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
      if (_db) {
        _db.ref('tajbi_db/' + key).set(val).catch(err => {
          console.warn('Firebase set failed:', err);
        });
      }
      return true;
    } catch (e) {
      console.error('LocalStorage write failed:', e);
      const msg = 'Storage space limit reached (5MB quota)! Please use image URLs or upload smaller files.';
      if (window.TajBi && typeof window.TajBi.showToast === 'function') {
        window.TajBi.showToast(msg, 'error');
      } else {
        alert(msg);
      }
      return false;
    }
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  let _db = null;
  function initFirebase() {
    if (window.firebase && typeof window.firebase.database === 'function') {
      try {
        _db = window.firebase.database();
        _db.ref('tajbi_db').on('value', snapshot => {
          const data = snapshot.val();
          if (data) {
            Object.entries(data).forEach(([key, val]) => {
              try {
                localStorage.setItem(PREFIX + key, JSON.stringify(val));
              } catch(e) {
                console.error('Failed syncing remote key:', key, e);
              }
            });
            window.dispatchEvent(new CustomEvent('store-updated'));
          } else {
            const allData = {
              services: get('services') || [],
              categories: get('categories') || [],
              settings: get('settings') || {},
              testimonials: get('testimonials') || [],
              partners: get('partners') || [],
              blog: get('blog') || [],
              bookings: get('bookings') || [],
              inquiries: get('inquiries') || []
            };
            _db.ref('tajbi_db').set(allData).catch(err => {
              console.warn('Firebase seed failed:', err);
            });
          }
        });
      } catch (e) {
        console.warn('Firebase DB init failed:', e);
      }
    }
  }

  const SEED = {
    settings: {
      brand: 'Ultimate Solution',
      tagline: 'Enterprise Business Platform',
      description: 'A world-class dynamic business operating platform powering the future of enterprise.',
      logo: '',
      favicon: '',
      primaryColor: '#4A5D23',
      accentColor: '#C8A96E',
      bgColor: '#FAF8F3',
      fontHeading: 'Playfair Display',
      fontBody: 'DM Sans',
      darkMode: false,
      maintenanceMode: false,
      whatsapp: '+1234567890',
      email: 'hello@ultimatesolution.com',
      phone: '+1 (555) 000-0000',
      address: '123 Innovation Street, Tech City, TC 00000',
      socialLinks: {
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        twitter: 'https://twitter.com',
      },
      cookieConsent: true,
      heroTitle: 'Elevate Your Business to New Heights',
      heroSubtitle: 'A world-class platform that scales with your ambition. Enterprise solutions crafted with precision, delivered with excellence.',
      heroCTA: 'Explore Services',
      heroCTA2: 'Get In Touch',
      heroImage: 'assets/images/hero.png',
      aiKnowledge: `About Us:\nWe are a premier business operating platform delivering top-tier solutions in Technology, Creative Design, Premium Tourism, and Corporate Training.\n\nFrequently Asked Questions (FAQs):\nQ: How can I register or sign up for services?\nA: You can easily click the "Get Started" or "Request Consultation" buttons on the landing page, or open any service details page to use our dedicated inquiry widgets!\n\nQ: Are there any current discounts?\nA: Yes! We occasionally offer special discounts across packages. You can find original strike-through prices directly displayed alongside promotional prices under our program listings.`,
    },

    categories: [
      { id: 'cat_tech',     name: 'Technology',     slug: 'technology',    iconId: 'code',      color: '#4A5D23', order: 1 },
      { id: 'cat_travel',   name: 'Travel',         slug: 'travel',        iconId: 'globe',     color: '#2B6CB0', order: 2 },
      { id: 'cat_business', name: 'Business',       slug: 'business',      iconId: 'briefcase', color: '#C8A96E', order: 3 },
      { id: 'cat_creative', name: 'Creative',       slug: 'creative',      iconId: 'palette',   color: '#9B4DCA', order: 4 },
      { id: 'cat_security', name: 'Security',       slug: 'security',      iconId: 'shield',    color: '#2D7D46', order: 5 },
      { id: 'cat_events',   name: 'Events',         slug: 'events',        iconId: 'calendar',  color: '#B7791F', order: 6 },
    ],

    services: [
      {
        id: 'svc_tourism', categoryId: 'cat_travel', slug: 'tourism',
        name: 'Premium Tourism', shortDesc: 'Curated luxury travel experiences across the globe.',
        iconId: 'compass', heroImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=450&fit=crop',
        description: 'Experience the world like never before with our premium tourism services. We craft bespoke travel itineraries that blend culture, adventure, and luxury.',
        features: ['Bespoke Itineraries','5-Star Accommodation','Private Transfers','Expert Local Guides','24/7 Concierge'],
        gallery: [
          { id: uid(), url: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800', caption: 'Maldives Paradise', type: 'image' },
          { id: uid(), url: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800', caption: 'Santorini Sunset', type: 'image' },
          { id: uid(), url: 'https://images.unsplash.com/photo-1559494007-9f5847c49d94?w=800', caption: 'Bali Retreat', type: 'image' },
        ],
        pricing: [
          { id: uid(), name: 'Explorer', price: 999, period: 'per person', features: ['3-Day Trip','Budget Hotels','Group Tour','Travel Guide'], highlighted: false },
          { id: uid(), name: 'Premium', price: 2999, period: 'per person', features: ['7-Day Trip','4-Star Hotels','Private Tour','Concierge','Transfers'], highlighted: true },
          { id: uid(), name: 'Luxury', price: 7999, period: 'per person', features: ['14-Day Trip','5-Star Resorts','VIP Experience','Butler Service','Private Jet'], highlighted: false },
        ],
        faq: [
          { q: 'What is included in the package?', a: 'All packages include accommodation, transportation, guided tours, and 24/7 support.' },
          { q: 'Can I customize my itinerary?', a: 'Absolutely! All packages are fully customizable to match your preferences.' },
        ],
        testimonials: [],
        tags: ['Travel','Luxury','Tours','Adventure'],
        visible: true, featured: true, order: 1,
        whatsapp: true, bookingForm: true, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_ai', categoryId: 'cat_tech', slug: 'ai-services',
        name: 'AI Solutions', shortDesc: 'Cutting-edge artificial intelligence for your enterprise.',
        iconId: 'cpu', heroImage: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=450&fit=crop',
        description: 'Transform your business with state-of-the-art AI solutions. From machine learning models to intelligent automation, we build the future today.',
        features: ['Machine Learning','Natural Language Processing','Computer Vision','Predictive Analytics','AI Automation'],
        gallery: [
          { id: uid(), url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800', caption: 'AI Neural Networks', type: 'image' },
          { id: uid(), url: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=800', caption: 'Data Processing', type: 'image' },
        ],
        pricing: [
          { id: uid(), name: 'Starter', price: 499, period: '/month', features: ['5 AI Models','Basic Analytics','API Access','Email Support'], highlighted: false },
          { id: uid(), name: 'Business', price: 1499, period: '/month', features: ['Unlimited Models','Advanced Analytics','Priority API','Dedicated Support','Custom Training'], highlighted: true },
          { id: uid(), name: 'Enterprise', price: 'Custom', period: '', features: ['White Label','On-Premise Deploy','SLA 99.9%','24/7 Support','Custom Integration'], highlighted: false },
        ],
        faq: [
          { q: 'Do I need technical expertise?', a: 'No! Our platform is designed for non-technical users with an intuitive interface.' },
          { q: 'How long does implementation take?', a: 'Most solutions are deployed within 2-4 weeks depending on complexity.' },
        ],
        testimonials: [],
        tags: ['AI','Machine Learning','Automation','Analytics'],
        visible: true, featured: true, order: 2,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_web', categoryId: 'cat_tech', slug: 'web-development',
        name: 'Web Development', shortDesc: 'Premium websites and web applications built to perfection.',
        iconId: 'code', heroImage: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=450&fit=crop',
        description: 'We craft exceptional digital experiences. From stunning landing pages to complex enterprise platforms, our development team delivers pixel-perfect results.',
        features: ['Custom Design','Responsive Layout','SEO Optimization','CMS Integration','Performance Tuned'],
        gallery: [
          { id: uid(), url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800', caption: 'Modern UI Design', type: 'image' },
          { id: uid(), url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800', caption: 'Code Architecture', type: 'image' },
        ],
        pricing: [
          { id: uid(), name: 'Landing Page', price: 799, period: 'one-time', features: ['5 Sections','Mobile Responsive','Contact Form','SEO Ready','1 Month Support'], highlighted: false },
          { id: uid(), name: 'Business Site', price: 2499, period: 'one-time', features: ['Unlimited Pages','CMS','Blog','E-Commerce','3 Month Support'], highlighted: true },
          { id: uid(), name: 'Enterprise App', price: 'Custom', period: '', features: ['Full Stack','Custom Features','API Integration','Ongoing Support','Dedicated Team'], highlighted: false },
        ],
        faq: [
          { q: 'How long to build my website?', a: 'Landing pages take 1-2 weeks. Full business sites take 4-8 weeks.' },
          { q: 'Do you provide hosting?', a: 'Yes, we offer managed cloud hosting with 99.9% uptime guarantee.' },
        ],
        testimonials: [],
        tags: ['Web','Development','Design','Frontend'],
        visible: true, featured: true, order: 3,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_mobile', categoryId: 'cat_tech', slug: 'mobile-apps',
        name: 'Mobile Apps', shortDesc: 'Native and cross-platform mobile applications.',
        iconId: 'smartphone', heroImage: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=450&fit=crop',
        description: 'Build powerful mobile applications for iOS and Android. Our team delivers smooth, performant apps that users love.',
        features: ['iOS & Android','Cross-Platform','Push Notifications','Offline Mode','App Store Deploy'],
        gallery: [],
        pricing: [
          { id: uid(), name: 'MVP', price: 3999, period: 'one-time', features: ['Core Features','iOS or Android','Basic UI','3 Months Support'], highlighted: false },
          { id: uid(), name: 'Full App', price: 8999, period: 'one-time', features: ['iOS & Android','Custom UI','Backend API','6 Months Support'], highlighted: true },
          { id: uid(), name: 'Enterprise', price: 'Custom', period: '', features: ['Enterprise Features','Dedicated Team','Priority Support','White Label'], highlighted: false },
        ],
        faq: [], testimonials: [],
        tags: ['Mobile','iOS','Android','App'],
        visible: true, featured: false, order: 4,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_uiux', categoryId: 'cat_creative', slug: 'ui-ux-design',
        name: 'UI/UX Design', shortDesc: 'World-class design that converts and delights.',
        iconId: 'layers', heroImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=600&h=450&fit=crop',
        description: 'Design that speaks to your users. We combine psychology, aesthetics, and usability to create interfaces that are both beautiful and effective.',
        features: ['User Research','Wireframing','Prototyping','Design Systems','Usability Testing'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Design','UX','UI','Figma'],
        visible: true, featured: false, order: 5,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_marketing', categoryId: 'cat_business', slug: 'digital-marketing',
        name: 'Digital Marketing', shortDesc: 'Drive growth with data-driven marketing strategies.',
        iconId: 'trending-up', heroImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=450&fit=crop',
        description: 'Scale your brand with our comprehensive digital marketing services. From SEO to social media, we drive real, measurable results.',
        features: ['SEO & SEM','Social Media','Content Marketing','Email Campaigns','Analytics & Reporting'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Marketing','SEO','Social Media','Growth'],
        visible: true, featured: false, order: 6,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_events', categoryId: 'cat_events', slug: 'event-management',
        name: 'Event Management', shortDesc: 'Flawless corporate and luxury event execution.',
        iconId: 'calendar', heroImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=450&fit=crop',
        description: 'From intimate corporate gatherings to grand international conferences, we orchestrate events that leave lasting impressions.',
        features: ['Venue Sourcing','A/V Production','Catering Coordination','Guest Management','Virtual Events'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Events','Corporate','Conference','Luxury'],
        visible: true, featured: false, order: 7,
        whatsapp: true, bookingForm: true, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_cyber', categoryId: 'cat_security', slug: 'cyber-security',
        name: 'Cyber Security', shortDesc: 'Enterprise-grade protection for your digital assets.',
        iconId: 'shield', heroImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=450&fit=crop',
        description: 'Protect your business from threats with our comprehensive cybersecurity solutions. We safeguard your data, systems, and reputation.',
        features: ['Penetration Testing','Security Audits','Threat Monitoring','Incident Response','Compliance'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Security','Cyber','Protection','Compliance'],
        visible: true, featured: false, order: 8,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_cloud', categoryId: 'cat_tech', slug: 'cloud-services',
        name: 'Cloud Services', shortDesc: 'Scalable cloud infrastructure and managed services.',
        iconId: 'cloud', heroImage: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=450&fit=crop',
        description: 'Migrate, optimize, and scale in the cloud. Our certified cloud architects design solutions that grow with your business.',
        features: ['Cloud Migration','Serverless Architecture','DevOps & CI/CD','Cost Optimization','Disaster Recovery'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Cloud','AWS','Azure','DevOps'],
        visible: true, featured: false, order: 9,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_training', categoryId: 'cat_business', slug: 'training',
        name: 'Corporate Training', shortDesc: 'Elevate your team with world-class training programs.',
        iconId: 'book', heroImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&h=450&fit=crop',
        description: 'Invest in your greatest asset — your people. Our customized training programs are designed to unlock peak performance.',
        features: ['Leadership Development','Technical Training','Soft Skills','Online Courses','Certification Programs'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Training','Education','Leadership','Skills'],
        visible: true, featured: false, order: 10,
        whatsapp: true, bookingForm: true, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_consulting', categoryId: 'cat_business', slug: 'consulting',
        name: 'Business Consulting', shortDesc: 'Strategic insights to accelerate your growth.',
        iconId: 'briefcase', heroImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=450&fit=crop',
        description: 'Navigate complex business challenges with expert guidance. Our consultants bring decades of experience to drive transformational change.',
        features: ['Strategy Development','Process Optimization','Market Research','Financial Advisory','Digital Transformation'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['Consulting','Strategy','Business','Advisory'],
        visible: true, featured: false, order: 11,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
      {
        id: 'svc_iot', categoryId: 'cat_tech', slug: 'iot-solutions',
        name: 'IoT Solutions', shortDesc: 'Connect your world with smart IoT ecosystems.',
        iconId: 'link', heroImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=800&fit=crop',
        cardImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=450&fit=crop',
        description: 'Build intelligent connected systems that transform how your business operates. From smart sensors to full IoT platforms.',
        features: ['Device Management','Real-time Monitoring','Edge Computing','Predictive Maintenance','Data Analytics'],
        gallery: [], pricing: [], faq: [], testimonials: [],
        tags: ['IoT','Smart','Connected','Automation'],
        visible: true, featured: false, order: 12,
        whatsapp: true, bookingForm: false, inquiryForm: true,
        externalLinks: [],
      },
    ],

    testimonials: [
      { id: uid(), name: 'Sarah Mitchell', role: 'CEO, TechVentures', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces', rating: 5, text: 'TajBi completely transformed how we operate. The platform is incredibly intuitive, and the customer-facing experience is breathtaking. Our conversions went up 340% in the first month.', service: 'Web Development', featured: true },
      { id: uid(), name: 'James Rodriguez', role: 'CTO, InnovateCorp', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces', rating: 5, text: 'The AI solutions team delivered beyond expectations. The platform is robust, scalable, and the support is world-class. This is genuinely the best business platform I have ever worked with.', service: 'AI Solutions', featured: true },
      { id: uid(), name: 'Aisha Hassan', role: 'Director, GlobalTravel', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces', rating: 5, text: 'Our tourism portal has never looked better. Clients rave about the experience. The gallery, booking system, and contact integration work flawlessly. Absolutely stunning work.', service: 'Premium Tourism', featured: true },
      { id: uid(), name: 'Michael Chen', role: 'Founder, StartupX', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces', rating: 5, text: 'From concept to launch in 3 weeks. The team is exceptional, the code quality is outstanding, and the design is world-class. TajBi is in a league of its own.', service: 'Mobile Apps', featured: true },
      { id: uid(), name: 'Elena Vasquez', role: 'CMO, BrandForward', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces', rating: 5, text: 'Our digital marketing campaigns have never performed this well. The analytics dashboard gives us insights we never had before. Exceptional value.', service: 'Digital Marketing', featured: false },
    ],

    partners: [
      { id: uid(), name: 'Google', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/1200px-Google_2015_logo.svg.png', url: 'https://google.com', order: 1 },
      { id: uid(), name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/1200px-Microsoft_logo.svg.png', url: 'https://microsoft.com', order: 2 },
      { id: uid(), name: 'Amazon', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/1200px-Amazon_logo.svg.png', url: 'https://aws.amazon.com', order: 3 },
      { id: uid(), name: 'Stripe', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/1200px-Stripe_Logo%2C_revised_2016.svg.png', url: 'https://stripe.com', order: 4 },
      { id: uid(), name: 'Vercel', logo: 'https://assets.vercel.com/image/upload/v1588805858/repositories/vercel/logo.png', url: 'https://vercel.com', order: 5 },
      { id: uid(), name: 'Cloudflare', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Cloudflare_Logo.png/1200px-Cloudflare_Logo.png', url: 'https://cloudflare.com', order: 6 },
    ],

    stats: [
      { id: uid(), label: 'Projects Delivered', value: 1240, suffix: '+', iconId: 'check-circle' },
      { id: uid(), label: 'Happy Clients',       value: 890,  suffix: '+', iconId: 'users' },
      { id: uid(), label: 'Countries Served',    value: 54,   suffix: '',  iconId: 'globe' },
      { id: uid(), label: 'Years of Excellence', value: 12,   suffix: '+', iconId: 'award' },
    ],

    blog: [
      { id: uid(), title: 'The Future of AI in Enterprise Business', slug: 'ai-enterprise-future', excerpt: 'How artificial intelligence is reshaping the way corporations operate, compete, and innovate.', image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&h=500&fit=crop', category: 'Technology', author: 'James Chen', date: '2026-06-15', readTime: '8 min', featured: true },
      { id: uid(), title: 'Designing for the Premium User Experience', slug: 'premium-ux-design', excerpt: 'What separates a good interface from a breathtaking one? A deep dive into premium UI/UX principles.', image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=500&fit=crop', category: 'Design', author: 'Sarah Lee', date: '2026-06-10', readTime: '6 min', featured: true },
      { id: uid(), title: 'Cloud Migration: A Step-by-Step Guide', slug: 'cloud-migration-guide', excerpt: 'Everything you need to know about migrating your infrastructure to the cloud safely and efficiently.', image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&h=500&fit=crop', category: 'Cloud', author: 'Mike Rodriguez', date: '2026-06-05', readTime: '10 min', featured: false },
    ],

    menus: {
      main: [
        { id: uid(), label: 'Home', url: '/', target: '_self', type: 'internal', children: [] },
        { id: uid(), label: 'Services', url: '#services', target: '_self', type: 'anchor', children: [
          { id: uid(), label: 'Technology', url: '#services', target: '_self', type: 'anchor' },
          { id: uid(), label: 'Travel & Tourism', url: 'service.html?id=svc_tourism', target: '_self', type: 'internal' },
          { id: uid(), label: 'Business Consulting', url: 'service.html?id=svc_consulting', target: '_self', type: 'internal' },
          { id: uid(), label: 'Creative Services', url: 'service.html?id=svc_uiux', target: '_self', type: 'internal' },
        ]},
        { id: uid(), label: 'About', url: '#about', target: '_self', type: 'anchor', children: [] },
        { id: uid(), label: 'Blog', url: '#blog', target: '_self', type: 'anchor', children: [] },
        { id: uid(), label: 'Contact', url: '#contact', target: '_self', type: 'anchor', children: [] },
      ],
      footer: [],
    },

    pages: {},
    bookings: [],
    inquiries: [],
    users: [
      { id: 'usr_admin', username: 'admin', password: ADMIN_PASS, role: 'super_admin', name: 'Admin User', email: 'admin@tajbi.com', avatar: '' },
    ],
    analytics: { visits: [], clicks: [] },
  };

  /* ── INITIALIZATION ────────────────────────────────────── */
  function init() {
    if (!get('initialized')) {
      Object.entries(SEED).forEach(([k, v]) => set(k, v));
      set('initialized', true);
    } else {
      const currentSettings = get('settings') || {};
      if (currentSettings.brand === 'TajBi' || !currentSettings.brand) {
        currentSettings.brand = 'Ultimate Solution';
        if (currentSettings.email === 'hello@tajbi.com') {
          currentSettings.email = 'hello@ultimatesolution.com';
        }
        set('settings', currentSettings);
      }
    }
    initFirebase();
  }

  /* ── GENERIC CRUD ──────────────────────────────────────── */
  function getAll(collection) { return get(collection) || []; }
  function getById(collection, id) { return getAll(collection).find(i => i.id === id) || null; }
  function create(collection, data) {
    const items = getAll(collection);
    const item = { id: uid(), ...data, createdAt: new Date().toISOString() };
    items.push(item);
    set(collection, items);
    return item;
  }
  function update(collection, id, data) {
    const items = getAll(collection);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data, updatedAt: new Date().toISOString() };
    set(collection, items);
    return items[idx];
  }
  function remove(collection, id) {
    const items = getAll(collection).filter(i => i.id !== id);
    set(collection, items);
    return true;
  }

  /* ── SETTINGS ──────────────────────────────────────────── */
  function getSettings() { return get('settings') || SEED.settings; }
  function updateSettings(data) { const s = { ...getSettings(), ...data }; set('settings', s); return s; }

  /* ── SERVICES ──────────────────────────────────────────── */
  function getServices(opts = {}) {
    let items = get('services') || [];
    if (opts.visible) items = items.filter(s => s.visible);
    if (opts.featured) items = items.filter(s => s.featured);
    if (opts.categoryId) items = items.filter(s => s.categoryId === opts.categoryId);
    return items.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  function getServiceBySlug(slug) { return (get('services') || []).find(s => s.slug === slug) || null; }
  function getServiceById(id) { return (get('services') || []).find(s => s.id === id) || null; }
  function createService(data) {
    const services = get('services') || [];
    const slug = (data.slug || data.name || 'service')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const item = {
      id: uid(),
      slug,
      gallery: [],
      pricing: [],
      faq: [],
      testimonials: [],
      tags: [],
      features: [],
      externalLinks: [],
      productImages: [],
      visible: true,
      featured: false,
      whatsapp: true,
      bookingForm: false,
      inquiryForm: true,
      ...data,
      order: services.length + 1,
      createdAt: new Date().toISOString()
    };
    services.push(item);
    set('services', services);
    return item;
  }
  function updateService(id, data) {
    const services = get('services') || [];
    const idx = services.findIndex(s => s.id === id);
    if (idx === -1) return null;
    services[idx] = { ...services[idx], ...data };
    set('services', services);
    return services[idx];
  }
  function deleteService(id) { set('services', (get('services') || []).filter(s => s.id !== id)); }

  /* ── AUTH ──────────────────────────────────────────────── */
  function login(username, password) {
    const users = get('users') || SEED.users;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) { set('session', { userId: user.id, role: user.role, name: user.name, loginAt: Date.now() }); return user; }
    return null;
  }
  function logout() { localStorage.removeItem(PREFIX + 'session'); }
  function getSession() {
    const s = get('session');
    if (!s) return null;
    if (Date.now() - s.loginAt > 86400000) { logout(); return null; }
    return s;
  }

  /* ── ANALYTICS ─────────────────────────────────────────── */
  function trackVisit(page) {
    const analytics = get('analytics') || { visits: [], clicks: [] };
    analytics.visits.push({ page, ts: Date.now(), date: new Date().toDateString() });
    if (analytics.visits.length > 10000) analytics.visits = analytics.visits.slice(-5000);
    set('analytics', analytics);
  }
  function trackClick(label, url) {
    const analytics = get('analytics') || { visits: [], clicks: [] };
    analytics.clicks.push({ label, url, ts: Date.now() });
    set('analytics', analytics);
  }
  function getAnalyticsSummary() {
    const analytics = get('analytics') || { visits: [], clicks: [] };
    const today = new Date().toDateString();
    const todayVisits = analytics.visits.filter(v => v.date === today).length;
    const weekAgo = Date.now() - 7 * 86400000;
    const weekVisits = analytics.visits.filter(v => v.ts > weekAgo).length;
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      const ds = d.toDateString();
      return { label: d.toLocaleDateString('en', { weekday: 'short' }), count: analytics.visits.filter(v => v.date === ds).length };
    });
    return { total: analytics.visits.length, today: todayVisits, week: weekVisits, days };
  }

  /* ── BOOKINGS / INQUIRIES ──────────────────────────────── */
  function submitBooking(data) { return create('bookings', { ...data, status: 'pending' }); }
  function submitInquiry(data) { return create('inquiries', { ...data, status: 'new' }); }
  function getBookings() { return get('bookings') || []; }
  function getInquiries() { return get('inquiries') || []; }

  /* ── MENUS ─────────────────────────────────────────────── */
  function getMenu(name = 'main') { const menus = get('menus') || {}; return menus[name] || []; }
  function updateMenu(name, items) { const menus = get('menus') || {}; menus[name] = items; set('menus', menus); }

  return {
    init, uid,
    getAll, getById, create, update, remove,
    getSettings, updateSettings,
    getServices, getServiceBySlug, getServiceById, createService, updateService, deleteService,
    getTestimonials:  () => get('testimonials') || [],
    getPartners:      () => get('partners') || [],
    getStats:         () => get('stats') || [],
    getBlog:          () => get('blog') || [],
    getCategories:    () => get('categories') || [],
    login, logout, getSession,
    trackVisit, trackClick, getAnalyticsSummary,
    submitBooking, submitInquiry, getBookings, getInquiries,
    getMenu, updateMenu,
    get, set,
  };
})();

Store.init();
window.Store = Store;
