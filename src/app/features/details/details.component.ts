import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DetaisService } from './servieces/detais.service';
import { Product } from '../../core/models/product.interface';
import { CartService } from '../../shared/components/card/servies/cart.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-details',
  imports: [],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})
export class DetailsComponent implements OnInit {
private readonly activatedRoute = inject(ActivatedRoute);
private readonly detaisService = inject(DetaisService);
private readonly cartService = inject(CartService);
private readonly wishlistService = inject(WishlistService);
private readonly toastrService = inject(ToastrService);

id:string | null = null;
productDetails: Product ={} as Product;

// Loading states
isAddingToCart = signal<boolean>(false);
isTogglingWishlist = signal<boolean>(false);

ngOnInit(): void {
  this.activatedRoute.paramMap.subscribe({
    next: (urlparams) => {
      this.id = urlparams.get('id');
      if (this.id) {
        this.getProductDetails();
      }
    },
    error: (err) => console.error('Error fetching product ID:', err)
  });
}

getProductDetails(): void {
  if (this.id) {
    this.detaisService.getProductDetails(this.id).subscribe({
      next: (res) => {
        console.log('Product Details:', res);
        this.productDetails = res.data;
      },
      error: (err) => {
        console.error('Error fetching product details:', err);
      }
    });
  }
}

addToCart(): void {
  if (this.isAddingToCart() || !this.productDetails.id) return;
  
  this.isAddingToCart.set(true);
  
  this.cartService.addToCart(this.productDetails.id).subscribe({
    next: (res: any) => {
      this.isAddingToCart.set(false);
      
      if (res.status === "success") {
        this.toastrService.success(
          `${this.productDetails.title.split(" ", 3).join(" ")} added to cart!`,
          '🛒 Success',
          {
            timeOut: 3000,
            progressBar: true,
            positionClass: 'toast-bottom-right'
          }
        );
      }
    },
    error: (error: any) => {
      this.isAddingToCart.set(false);
      console.error('Cart error:', error);
      
      const errorMessage = error.error?.message || 'Failed to add product to cart';
      this.toastrService.error(
        errorMessage,
        '❌ Error',
        {
          timeOut: 5000,
          progressBar: true,
          positionClass: 'toast-bottom-right'
        }
      );
    }
  });
}

toggleWishlist(): void {
  if (this.isTogglingWishlist() || !this.productDetails.id) return;
  
  this.isTogglingWishlist.set(true);
  
  this.wishlistService.toggleWishlist(this.productDetails.id).subscribe({
    next: (response) => {
      this.isTogglingWishlist.set(false);
      
      if (response.status === 'success') {
        const isInWishlist = this.wishlistService.isInWishlist(this.productDetails.id);
        const action = isInWishlist ? 'added to' : 'removed from';
        const icon = isInWishlist ? '❤️' : '💔';
        
        this.toastrService.success(
          `${this.productDetails.title.split(" ", 3).join(" ")} ${action} wishlist!`,
          `${icon} Wishlist`,
          {
            timeOut: 3000,
            progressBar: true,
            positionClass: 'toast-bottom-right'
          }
        );
      }
    },
    error: (error) => {
      this.isTogglingWishlist.set(false);
      console.error('Wishlist error:', error);
      
      const errorMessage = error.error?.message || 'Failed to update wishlist';
      this.toastrService.error(
        errorMessage,
        '❌ Error',
        {
          timeOut: 5000,
          progressBar: true,
          positionClass: 'toast-bottom-right'
        }
      );
    }
  });
}

// Check if product is in wishlist
isInWishlist(): boolean {
  return this.wishlistService.isInWishlist(this.productDetails.id);
}

// Get discount percentage if available
getDiscountPercentage(): number {
  if (this.productDetails.priceAfterDiscount && this.productDetails.priceAfterDiscount < this.productDetails.price) {
    return Math.round(((this.productDetails.price - this.productDetails.priceAfterDiscount) / this.productDetails.price) * 100);
  }
  return 0;
}

  }
