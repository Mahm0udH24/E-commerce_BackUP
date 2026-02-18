// Quick script to populate wishlist with sample items
// Paste this into your browser console when on the Angular app

console.log('🔧 Populating wishlist with sample items...');

const sampleItems = [
    '675f55a52e14f345cc4c85ce',
    '675f55a52e14f345cc4c85cf',
    '675f55a52e14f345cc4c85d0',
    '675f55a52e14f345cc4c85d1',
    '675f55a52e14f345cc4c85d2'
];

// Add items to localStorage
localStorage.setItem('wishlist_items', JSON.stringify(sampleItems));

console.log('✅ Added sample items to wishlist:', sampleItems);
console.log('📝 Current wishlist:', JSON.parse(localStorage.getItem('wishlist_items') || '[]'));

// Reload page to see the items
console.log('🔄 Reloading page...');
window.location.reload();
