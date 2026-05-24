import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  getDocFromServer
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from './firebase';
import { Product, Review, Category, Combo, Banner } from './types';
import { initialProducts, initialReviews, categories as initialCategories, initialCombos, initialBanners } from './data';

// Upload product or review image to Firebase Storage
export async function uploadImage(file: File, folder: string): Promise<string> {
  const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
  const storageRef = ref(storage, `${folder}/${fileName}`);
  
  try {
    const uploadResult = await uploadBytes(storageRef, file);
    return await getDownloadURL(uploadResult.ref);
  } catch (error) {
    console.error('Firebase Storage upload failed:', error);
    throw new Error('Image upload failed. Please try again.');
  }
}

// Save or Update Product
export async function dbSaveProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await setDoc(doc(db, 'products', product.id), product);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete Product
export async function dbDeleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Save or Update Review
export async function dbSaveReview(review: Review): Promise<void> {
  const path = `reviews/${review.id}`;
  try {
    await setDoc(doc(db, 'reviews', review.id), review);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete Review
export async function dbDeleteReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Save or Update Category
export async function dbSaveCategory(category: Category): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    await setDoc(doc(db, 'categories', category.id), category);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete Category
export async function dbDeleteCategory(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Save or Update Combo
export async function dbSaveCombo(combo: Combo): Promise<void> {
  const path = `combos/${combo.id}`;
  try {
    await setDoc(doc(db, 'combos', combo.id), combo);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete Combo
export async function dbDeleteCombo(comboId: string): Promise<void> {
  const path = `combos/${comboId}`;
  try {
    await deleteDoc(doc(db, 'combos', comboId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Save or Update Banner
export async function dbSaveBanner(banner: Banner): Promise<void> {
  const path = `banners/${banner.id}`;
  try {
    await setDoc(doc(db, 'banners', banner.id), banner);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete Banner
export async function dbDeleteBanner(bannerId: string): Promise<void> {
  const path = `banners/${bannerId}`;
  try {
    await deleteDoc(doc(db, 'banners', bannerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Seed the Cloud database with pre-defined mock data to avoid empty screens
export async function seedInitialDataIfEmpty(): Promise<void> {
  // Test connection first
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Please check your Firebase configuration. Client appears to be offline.");
      return;
    }
  }

  try {
    // 0. Check categories count
    const categoriesSnap = await getDocs(collection(db, 'categories'));
    if (categoriesSnap.empty) {
      console.log('Seeding initial categories to Firestore...');
      for (const cat of initialCategories) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }
    }

    // 1. Check products count
    const productsSnap = await getDocs(collection(db, 'products'));
    if (productsSnap.empty) {
      console.log('Seeding initial products to Firestore...');
      for (const product of initialProducts) {
        await setDoc(doc(db, 'products', product.id), product);
      }
    }

    // 2. Check reviews count
    const reviewsSnap = await getDocs(collection(db, 'reviews'));
    if (reviewsSnap.empty) {
      console.log('Seeding initial reviews to Firestore...');
      for (const review of initialReviews) {
        await setDoc(doc(db, 'reviews', review.id), review);
      }
    }

    // 3. Check combos count
    const combosSnap = await getDocs(collection(db, 'combos'));
    if (combosSnap.empty) {
      console.log('Seeding initial combos to Firestore...');
      for (const combo of initialCombos) {
        await setDoc(doc(db, 'combos', combo.id), combo);
      }
    }

    // 4. Check banners count
    const bannersSnap = await getDocs(collection(db, 'banners'));
    if (bannersSnap.empty) {
      console.log('Seeding initial banners to Firestore...');
      for (const banner of initialBanners) {
        await setDoc(doc(db, 'banners', banner.id), banner);
      }
    }
  } catch (error) {
    console.error('Seeding database failed:', error);
  }
}
