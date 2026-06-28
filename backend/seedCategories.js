require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Remove existing categories
    await Category.deleteMany({});
    console.log('Existing categories removed');

    // New Categories Data
    const categoriesToInsert = [
      {
        name: 'Hewan Peliharaan',
        description: 'Temukan berbagai macam hewan peliharaan lucu dan menggemaskan untuk menjadi sahabat baru Anda.',
        image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Makanan Hewan',
        description: 'Nutrisi terbaik dan makanan berkualitas tinggi untuk kesehatan hewan peliharaan kesayangan Anda.',
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Peralatan & Aksesoris',
        description: 'Lengkapi kebutuhan hewan dengan kandang, mainan, tali tuntun, dan aksesoris lainnya.',
        image: 'https://images.unsplash.com/photo-1623387641168-d9804dd9d10e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Perawatan & Kesehatan',
        description: 'Produk perawatan, sampo, vitamin, dan obat-obatan untuk menjaga kebersihan dan kesehatan peliharaan Anda.',
        image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      }
    ];

    // Insert new categories
    await Category.insertMany(categoriesToInsert);
    console.log('New categories added');

    // Update existing products with old category names
    await Product.updateMany({ category: { $regex: /best seller/i } }, { category: 'Hewan Peliharaan' });
    await Product.updateMany({ category: { $regex: /pet/i } }, { category: 'Hewan Peliharaan' });
    await Product.updateMany({ category: { $regex: /food/i } }, { category: 'Makanan Hewan' });
    await Product.updateMany({ category: { $regex: /makanan/i } }, { category: 'Makanan Hewan' });

    console.log('Products updated to match new categories');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
};

seedCategories();
