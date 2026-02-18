// Quick localStorage test for wishlist
// Run this in browser console on your Angular app

console.log('=== Wishlist localStorage Test ===');

// Check current wishlist
const current = localStorage.getItem('wishlist_items');
console.log('Current wishlist items:', current);

if (current) {
    try {
        const parsed = JSON.parse(current);
        console.log('Parsed items:', parsed);
        console.log('Item count:', parsed.length);
    } catch (e) {
        console.error('Error parsing localStorage:', e);
    }
}

// Add some test items
function addTestItems() {
    const testIds = [
        '675f55a52e14f345cc4c85ce',
        '675f55a52e14f345cc4c85cf', 
        '675f55a52e14f345cc4c85d0'
    ];
    
    localStorage.setItem('wishlist_items', JSON.stringify(testIds));
    console.log('Added test items:', testIds);
    
    // Refresh the page to see if items show up
    window.location.reload();
}

// Clear wishlist
function clearWishlist() {
    localStorage.removeItem('wishlist_items');
    console.log('Wishlist cleared');
    window.location.reload();
}

console.log('Available functions:');
console.log('- addTestItems() - adds 3 test product IDs');
console.log('- clearWishlist() - clears all wishlist items');

// Automatically add test items if none exist
if (!current || current === '[]') {
    console.log('No items found, adding test items...');
    addTestItems();
}
