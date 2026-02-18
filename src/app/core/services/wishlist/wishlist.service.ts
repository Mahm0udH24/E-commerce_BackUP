import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap, catchError, of, delay, map } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { WishlistResponse, WishlistActionResponse, WishlistItem } from '../../models/wishlist.interface';
import { ProductsService } from '../products/products.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private readonly httpClient = inject(HttpClient);
  private readonly productsService = inject(ProductsService);
  
  // Wishlist item count signal for reactive updates
  wishlistItemCount = signal<number>(0);
  
  // Wishlist items signal
  wishlistItems = signal<string[]>([]);
  
  // Full wishlist data signal
  wishlistData = signal<WishlistItem[]>([]);
  
  private readonly WISHLIST_KEY = 'wishlist_items';

  /**
   * Get wishlist items from localStorage
   */
  private getWishlistFromStorage(): string[] {
    try {
      const stored = localStorage.getItem(this.WISHLIST_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Save wishlist items to localStorage
   */
  private saveWishlistToStorage(items: string[]): void {
    try {
      localStorage.setItem(this.WISHLIST_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving wishlist to localStorage:', error);
    }
  }

  /**
   * Get user's wishlist with product details
   */
  getWishlist(): Observable<WishlistResponse> {
    const wishlistIds = this.getWishlistFromStorage();
    console.log('Wishlist IDs from storage:', wishlistIds);
    
    if (wishlistIds.length === 0) {
      console.log('No wishlist items found in storage');
      const emptyResponse: WishlistResponse = {
        status: 'success',
        count: 0,
        data: []
      };
      this.wishlistItems.set([]);
      this.wishlistData.set([]);
      this.wishlistItemCount.set(0);
      return of(emptyResponse).pipe(delay(300)); // Simulate API delay
    }

    // Get all products and filter by wishlist IDs (fetch more to ensure coverage)
    return this.productsService.getAllProuducts(1, undefined, 100).pipe(
      map((response: any) => {
        console.log('Products API response:', response);
        if (response.data) {
          // Try both _id and id fields to handle different API response formats
          const wishlistItems: WishlistItem[] = response.data
            .filter((product: any) => {
              const productId = product._id || product.id;
              const isIncluded = wishlistIds.includes(productId);
              console.log(`Product ${productId} included in wishlist:`, isIncluded);
              return isIncluded;
            })
            .map((product: any) => {
              const productId = product._id || product.id;
              console.log('Mapping product:', product.title);
              return {
                _id: productId,
                product: {
                  _id: productId,
                  title: product.title,
                  imageCover: product.imageCover,
                  price: product.price,
                  priceAfterDiscount: product.priceAfterDiscount,
                  category: product.category,
                  brand: product.brand,
                  ratingsAverage: product.ratingsAverage,
                  slug: product.slug
                },
                addedAt: new Date() // Mock date
              } as WishlistItem;
            });
          
          // If no items found but we have wishlist IDs, create sample data for testing
          if (wishlistItems.length === 0 && wishlistIds.length > 0) {
            console.log('No matching products found, creating sample data for testing...');
            const sampleWishlistItems: WishlistItem[] = wishlistIds.map((id, index) => ({
              _id: id,
              product: {
                _id: id,
                title: `Sample Product ${index + 1}`,
                imageCover: 'https://via.placeholder.com/300x200?text=Sample+Product',
                price: 100 + (index * 50),
                priceAfterDiscount: 80 + (index * 40),
                category: {
                  _id: 'sample-category',
                  name: 'Sample Category'
                },
                brand: {
                  _id: 'sample-brand',
                  name: 'Sample Brand'
                },
                ratingsAverage: 4.5,
                slug: `sample-product-${index + 1}`
              },
              addedAt: new Date()
            }));
            
            console.log('Created sample wishlist items:', sampleWishlistItems);
            this.wishlistData.set(sampleWishlistItems);
            this.wishlistItems.set(wishlistIds);
            this.wishlistItemCount.set(sampleWishlistItems.length);
            
            return {
              status: 'success',
              count: sampleWishlistItems.length,
              data: sampleWishlistItems
            } as WishlistResponse;
          }
          
          console.log('Final wishlist items:', wishlistItems);
          this.wishlistData.set(wishlistItems);
          this.wishlistItems.set(wishlistIds);
          this.wishlistItemCount.set(wishlistItems.length);
          
          const wishlistResponse: WishlistResponse = {
            status: 'success',
            count: wishlistItems.length,
            data: wishlistItems
          };
          console.log('Returning wishlist response:', wishlistResponse);
          return wishlistResponse;
        }
        console.log('No data in products response');
        return { status: 'success', count: 0, data: [] } as WishlistResponse;
      }),
      catchError(error => {
        console.error('Error fetching wishlist:', error);
        this.wishlistItemCount.set(0);
        this.wishlistItems.set([]);
        this.wishlistData.set([]);
        return of({ status: 'error', count: 0, data: [] } as WishlistResponse);
      })
    );
  }
  /**
   * Add product to wishlist
   */
  addToWishlist(productId: string): Observable<WishlistActionResponse> {
    const currentItems = this.getWishlistFromStorage();
    
    if (!currentItems.includes(productId)) {
      const updatedItems = [...currentItems, productId];
      this.saveWishlistToStorage(updatedItems);
      this.wishlistItems.set(updatedItems);
      this.wishlistItemCount.set(updatedItems.length);
      
      // Refresh wishlist data
      this.getWishlist().subscribe();
    }
    
    const response: WishlistActionResponse = {
      status: 'success',
      message: 'Product added to wishlist successfully'
    };
    
    return of(response).pipe(delay(300)); // Simulate API delay
  }

  /**
   * Remove product from wishlist
   */
  removeFromWishlist(productId: string): Observable<WishlistActionResponse> {
    const currentItems = this.getWishlistFromStorage();
    console.log('Removing product from wishlist:', productId);
    console.log('Current wishlist items:', currentItems);
    
    if (currentItems.includes(productId)) {
      const updatedItems = currentItems.filter(id => id !== productId);
      this.saveWishlistToStorage(updatedItems);
      this.wishlistItems.set(updatedItems);
      this.wishlistItemCount.set(updatedItems.length);
      
      // Update wishlist data
      const currentWishlistData = this.wishlistData();
      const updatedWishlistData = currentWishlistData.filter(item => item.product._id !== productId);
      this.wishlistData.set(updatedWishlistData);
      
      console.log('Updated wishlist items:', updatedItems);
    }
    
    const response: WishlistActionResponse = {
      status: 'success',
      message: 'Product removed from wishlist successfully'
    };
    
    return of(response).pipe(delay(300)); // Simulate API delay
  }

  /**
   * Check if product is in wishlist
   */
  isInWishlist(productId: string): boolean {
    return this.wishlistItems().includes(productId);
  }

  /**
   * Initialize wishlist count on app start
   */
  initializeWishlist(): void {
    this.getWishlist().subscribe({
      next: () => {}, // Count is updated in tap operator
      error: () => {
        this.wishlistItemCount.set(0);
        this.wishlistItems.set([]);
      }
    });
  }

  /**
   * Reset wishlist (e.g., on logout)
   */
  resetWishlist(): void {
    this.wishlistItemCount.set(0);
    this.wishlistItems.set([]);
    this.wishlistData.set([]);
  }

  /**
   * Clear all wishlist items
   */
  clearWishlist(): Observable<WishlistActionResponse> {
    console.log('Clearing entire wishlist...');
    
    // Clear localStorage
    this.saveWishlistToStorage([]);
    
    // Update signals
    this.wishlistItems.set([]);
    this.wishlistItemCount.set(0);
    this.wishlistData.set([]);
    
    const response: WishlistActionResponse = {
      status: 'success',
      message: 'Wishlist cleared successfully'
    };
    
    return of(response).pipe(delay(300)); // Simulate API delay
  }

  /**
   * Toggle product in wishlist
   */
  toggleWishlist(productId: string): Observable<WishlistActionResponse> {
    if (this.isInWishlist(productId)) {
      return this.removeFromWishlist(productId);
    } else {
      return this.addToWishlist(productId);
    }
  }
}
