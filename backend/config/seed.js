require('dotenv').config({ path: __dirname + '/../.env' });

const bcrypt = require('bcryptjs');
const sequelize = require('./database');
const { User, Service, Portfolio, Testimonial, Setting } = require('../models');

async function seedDatabase() {
  try {
    // ──────────────────────────────────────────────
    // 1. Admin User
    // ──────────────────────────────────────────────
    const existingAdmin = await User.findOne({ where: { email: 'admin@kmlatechnologies.com' } });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('Admin@123', 12);
      await User.create({
        name: 'KMLA Admin',
        email: 'admin@kmlatechnologies.com',
        password: hashedPassword,
        role: 'admin',
      });
      console.log('✅ Admin user seeded');
    }

    // ──────────────────────────────────────────────
    // 2. Company Settings
    // ──────────────────────────────────────────────
    const defaultSettings = {
      company_name: 'KMLA Technologies',
      tagline: 'Innovative Solutions for a Digital World',
      phone: '+91 98765 43210',
      email: 'info@kmlatechnologies.com',
      address: '123 Tech Park, Bangalore, Karnataka 560001, India',
      gst_number: '29ABCDE1234F1Z5',
      bank_name: 'State Bank of India',
      bank_account: '1234567890123456',
      bank_ifsc: 'SBIN0001234',
      bank_branch: 'Tech Park Branch',
      bank_account_type: 'Current',
      invoice_prefix: 'KMLA',
      invoice_starting_number: '1',
      default_tax_type: 'cgst_sgst',
      default_cgst: '9',
      default_sgst: '9',
      default_igst: '18',
      invoice_terms: 'Payment is due within 15 days of the invoice date.\nLate payments may attract interest at 1.5% per month.\nAll disputes are subject to Bangalore jurisdiction.\nThis is a computer-generated invoice and does not require a signature.',
      invoice_notes: 'Thank you for your business! We appreciate your trust in KMLA Technologies.',
    };

    for (const [key, value] of Object.entries(defaultSettings)) {
      const existing = await Setting.findOne({ where: { key } });
      if (!existing) {
        await Setting.create({ key, value });
      }
    }
    console.log('✅ Company settings seeded');

    // ──────────────────────────────────────────────
    // 3. Default Services
    // ──────────────────────────────────────────────
    const serviceCount = await Service.count();
    if (serviceCount === 0) {
      await Service.bulkCreate([
        {
          name: 'Web Development',
          icon_emoji: '🌐',
          short_desc: 'Scalable, fast, modern web apps built to perform and grow with your business.',
          long_desc: 'We build enterprise-grade web applications using the latest technologies. From single-page applications to complex e-commerce platforms, our development team delivers robust, scalable solutions that drive business growth.',
          features: JSON.stringify(['Custom Web Applications', 'E-commerce Solutions', 'Progressive Web Apps', 'API Development', 'Cloud Deployment']),
          display_order: 1,
          is_active: true,
        },
        {
          name: 'Web Design',
          icon_emoji: '🎨',
          short_desc: 'Pixel-perfect designs that captivate visitors and convert them into customers.',
          long_desc: 'Our design team creates stunning, modern websites that not only look beautiful but are strategically designed to achieve your business goals. Every pixel is placed with purpose.',
          features: JSON.stringify(['Responsive Design', 'Landing Pages', 'Brand Identity', 'Wireframing', 'Prototyping']),
          display_order: 2,
          is_active: true,
        },
        {
          name: 'UI/UX Design',
          icon_emoji: '📱',
          short_desc: 'Intuitive interfaces that users love to interact with every single day.',
          long_desc: 'We design user experiences that are both beautiful and functional. Through user research, testing, and iterative design, we create interfaces that delight users and drive engagement.',
          features: JSON.stringify(['User Research', 'Interaction Design', 'Usability Testing', 'Design Systems', 'Mobile-First Design']),
          display_order: 3,
          is_active: true,
        },
        {
          name: 'SEO Optimization',
          icon_emoji: '🔍',
          short_desc: 'Rank higher on search engines, reach further, and grow faster than ever.',
          long_desc: 'Our SEO experts use proven strategies to improve your website\'s visibility in search results. We focus on sustainable, white-hat techniques that deliver long-term results.',
          features: JSON.stringify(['Technical SEO', 'Content Strategy', 'Link Building', 'Local SEO', 'Analytics & Reporting']),
          display_order: 4,
          is_active: true,
        },
        {
          name: 'Digital Marketing',
          icon_emoji: '📢',
          short_desc: 'Data-driven marketing campaigns that deliver real, measurable ROI.',
          long_desc: 'From social media to PPC advertising, we create comprehensive digital marketing strategies that reach your target audience and drive conversions.',
          features: JSON.stringify(['Social Media Marketing', 'PPC Campaigns', 'Email Marketing', 'Content Marketing', 'Analytics & Optimization']),
          display_order: 5,
          is_active: true,
        },
        {
          name: 'IT Consulting',
          icon_emoji: '💡',
          short_desc: 'Strategic technology guidance to accelerate your business growth.',
          long_desc: 'Our experienced consultants help you navigate the complex technology landscape. We provide strategic advice on architecture, technology stack selection, and digital transformation.',
          features: JSON.stringify(['Technology Assessment', 'Digital Transformation', 'Architecture Planning', 'Security Auditing', 'Process Optimization']),
          display_order: 6,
          is_active: true,
        },
      ]);
      console.log('✅ Default services seeded');
    }

    // ──────────────────────────────────────────────
    // 4. Sample Portfolio Projects
    // ──────────────────────────────────────────────
    const portfolioCount = await Portfolio.count();
    if (portfolioCount === 0) {
      await Portfolio.bulkCreate([
        {
          title: 'E-Commerce Platform Redesign',
          category: 'Web Design',
          description: 'Complete redesign of a major e-commerce platform serving 50,000+ daily users. Improved conversion rates by 35% through data-driven UX improvements.',
          tech_stack: JSON.stringify(['React', 'Node.js', 'MongoDB', 'AWS']),
          display_order: 1,
          is_featured: true,
          is_active: true,
        },
        {
          title: 'HealthTrack Mobile App',
          category: 'UI/UX Design',
          description: 'Health and fitness tracking application with real-time biometric monitoring. Designed for both iOS and Android with a unified design system.',
          tech_stack: JSON.stringify(['React Native', 'Firebase', 'Figma']),
          display_order: 2,
          is_featured: true,
          is_active: true,
        },
        {
          title: 'FinEdge Analytics Dashboard',
          category: 'Development',
          description: 'Real-time financial analytics dashboard processing millions of transactions. Features interactive charts, predictive insights, and automated reporting.',
          tech_stack: JSON.stringify(['Vue.js', 'Python', 'PostgreSQL', 'D3.js']),
          display_order: 3,
          is_featured: true,
          is_active: true,
        },
        {
          title: 'GreenLeaf SEO Campaign',
          category: 'Marketing',
          description: 'Comprehensive SEO and content marketing campaign for an organic food company. Achieved first-page ranking for 45+ target keywords in 6 months.',
          tech_stack: JSON.stringify(['SEMrush', 'Google Analytics', 'WordPress']),
          display_order: 4,
          is_featured: false,
          is_active: true,
        },
        {
          title: 'CloudSync Enterprise Platform',
          category: 'Development',
          description: 'Enterprise-grade cloud synchronization platform handling petabytes of data. Built with microservices architecture for maximum scalability.',
          tech_stack: JSON.stringify(['Node.js', 'Kubernetes', 'Redis', 'gRPC']),
          display_order: 5,
          is_featured: false,
          is_active: true,
        },
        {
          title: 'ArtisanMarket Branding',
          category: 'Web Design',
          description: 'Full brand identity and web presence for a luxury artisan marketplace. Created a cohesive visual language across web, print, and social media.',
          tech_stack: JSON.stringify(['Figma', 'Illustrator', 'Next.js', 'Strapi']),
          display_order: 6,
          is_featured: false,
          is_active: true,
        },
      ]);
      console.log('✅ Portfolio projects seeded');
    }

    // ──────────────────────────────────────────────
    // 5. Sample Testimonials
    // ──────────────────────────────────────────────
    const testimonialCount = await Testimonial.count();
    if (testimonialCount === 0) {
      await Testimonial.bulkCreate([
        {
          client_name: 'Rajesh Kumar',
          client_role: 'CEO',
          client_company: 'TechVentures India',
          avatar_initials: 'RK',
          rating: 5,
          review_text: 'KMLA Technologies transformed our entire digital presence. Their team delivered a stunning website that increased our leads by 200%. The attention to detail and creative vision is unmatched. Highly recommend!',
          display_order: 1,
          is_active: true,
        },
        {
          client_name: 'Priya Sharma',
          client_role: 'Marketing Director',
          client_company: 'GrowthHub Digital',
          avatar_initials: 'PS',
          rating: 5,
          review_text: 'The SEO and digital marketing campaign delivered by KMLA exceeded all our expectations. We saw a 150% increase in organic traffic within just 4 months. Their data-driven approach really works.',
          display_order: 2,
          is_active: true,
        },
        {
          client_name: 'Amit Patel',
          client_role: 'Founder',
          client_company: 'StartupNest',
          avatar_initials: 'AP',
          rating: 5,
          review_text: 'Working with KMLA was an absolute pleasure. They took our rough idea and turned it into a beautiful, functional web application. The UI/UX design is world-class and our users love it.',
          display_order: 3,
          is_active: true,
        },
        {
          client_name: 'Sarah Chen',
          client_role: 'CTO',
          client_company: 'CloudFirst Solutions',
          avatar_initials: 'SC',
          rating: 5,
          review_text: 'Their technical expertise is outstanding. KMLA helped us architect and build a complex enterprise platform that handles millions of requests daily. Reliable, scalable, and beautifully designed.',
          display_order: 4,
          is_active: true,
        },
        {
          client_name: 'Vikram Malhotra',
          client_role: 'Managing Director',
          client_company: 'InnovateTech Corp',
          avatar_initials: 'VM',
          rating: 5,
          review_text: 'KMLA Technologies is our go-to partner for all things digital. They have delivered 5 projects for us and each one has been exceptional. Professional, creative, and always on time.',
          display_order: 5,
          is_active: true,
        },
      ]);
      console.log('✅ Testimonials seeded');
    }

    console.log('✅ Database seed complete');
  } catch (error) {
    console.error('❌ Seed error:', error);
  }
}

// Allow running as standalone script: npm run seed
if (require.main === module) {
  (async () => {
    try {
      await sequelize.authenticate();
      console.log('✅ MySQL connected');
      require('../models'); // register models
      await sequelize.sync({ alter: true });
      console.log('✅ Tables synced');
      await seedDatabase();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seed script failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
