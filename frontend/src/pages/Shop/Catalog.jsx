import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Loader2, Star, CheckCircle } from 'lucide-react';
import { productService } from '../../services/product.service';
import { orderService } from '../../services/order.service';
import Modal from '../../components/ui/Modal';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuth } from '../../hooks/useAuth';
import { purchaseService } from '../../services/purchase.service';

const Catalog = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const isSupplier = user?.role === 'SUPPLIER';

  // Checkout Modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productService.getProducts();
      setProducts(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const openCheckout = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setError(null);
    setOrderSuccess(false);
    setIsCheckoutOpen(true);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (isSupplier && !selectedWarehouseId) {
      setError('Please select a warehouse to deliver to.');
      return;
    }
    setOrderLoading(true);
    setError(null);
    try {
      if (isSupplier) {
        const payload = {
          warehouseId: selectedWarehouseId,
          items: [{
            productId: selectedProduct.id,
            quantity: quantity,
            wholesalePrice: selectedProduct.wholesalePrice
          }]
        };
        await purchaseService.createPurchase(payload);
      } else {
        const payload = {
          items: [{
            productId: selectedProduct.id,
            quantity: quantity,
            retailPrice: selectedProduct.retailPrice
          }]
        };
        await orderService.createOrder(payload);
      }
      setOrderSuccess(true);
      fetchProducts(); // Refresh stock
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setOrderLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.status !== 'Inactive' && 
    (p.productName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="h-full flex flex-col">
      <div className="mb-8 text-center bg-gradient-to-r from-primary to-indigo-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-4xl font-extrabold mb-3">{isSupplier ? 'Supplier Catalog' : 'Welcome to the Shop'}</h1>
        <p className="text-lg opacity-90">{isSupplier ? 'Browse products and place wholesale purchase orders.' : 'Browse our latest collection and enjoy retail purchases at great prices.'}</p>
        
        <div className="relative max-w-xl mx-auto mt-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search for clothes, brands, or categories..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-white/30 shadow-md transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        {loading ? (
          <div className="flex justify-center mt-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center mt-20 text-gray-500">No products found matching your search.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-2">
            {filteredProducts.map(product => {
              const inStock = product.stock > 0;
              const imgUrl = product.image ? `http://localhost:5000${product.image}` : null;
              return (
                <div key={product.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 overflow-hidden flex flex-col group">
                  <div className="h-56 bg-gray-50 relative flex items-center justify-center overflow-hidden">
                    {imgUrl ? (
                      <img src={imgUrl} alt={product.productName} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <span className="text-gray-300 font-medium">No Image</span>
                    )}
                    {!inStock && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                        <span className="bg-danger text-white px-4 py-1.5 rounded-full font-bold shadow-md transform -rotate-12 text-sm uppercase tracking-wide">Out of Stock</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-800 text-lg leading-tight line-clamp-2">{product.productName}</h3>
                      <div className="flex items-center text-yellow-400 bg-yellow-50 px-1.5 py-0.5 rounded text-xs font-bold ml-2">
                        <Star className="w-3 h-3 mr-0.5 fill-current" /> 4.8
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-2 line-clamp-1">{product.category} {product.brand && `• ${product.brand}`}</p>
                    
                    {isSupplier && (
                      <div className="text-xs text-gray-600 mb-3 space-y-1">
                        <p className="font-medium">Size: {product.size || 'N/A'} | Color: {product.color || 'N/A'}</p>
                        {product.Stocks?.map((stock, idx) => (
                          stock.quantity < 20 ? (
                            <p key={stock.id || idx} className="text-orange-600 font-bold flex items-center">
                              ⚠️ Low Stock: Only {stock.quantity} left in {stock.Warehouse?.name || 'Warehouse'}
                            </p>
                          ) : null
                        ))}
                      </div>
                    )}
                    <div className="mt-auto flex items-end justify-between">
                      <div>
                        <span className="text-xs text-gray-400 line-through mr-2">{formatCurrency((isSupplier ? product.wholesalePrice : product.retailPrice) * 1.2)}</span>
                        <span className="text-2xl font-black text-primary">{formatCurrency(isSupplier ? product.wholesalePrice : product.retailPrice)}</span>
                      </div>
                      <button 
                        disabled={!isSupplier && !inStock}
                        onClick={() => openCheckout(product)}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md
                          ${(isSupplier || inStock) ? 'bg-dark text-white hover:bg-primary hover:scale-105 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={isCheckoutOpen} onClose={() => !orderSuccess && setIsCheckoutOpen(false)} title={orderSuccess ? 'Order Placed!' : 'Instant Checkout'}>
        {orderSuccess ? (
          <div className="text-center py-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Order Successful!</h3>
            <p className="text-gray-500 mb-6">{isSupplier ? 'Your purchase order has been placed successfully.' : 'Your retail order has been placed and is being processed for delivery.'}</p>
            <button onClick={() => setIsCheckoutOpen(false)} className="bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-colors w-full">
              Continue Shopping
            </button>
          </div>
        ) : (
          selectedProduct && (
            <form onSubmit={handleCheckout} className="space-y-6">
              {error && <div className="p-3 bg-red-50 text-danger text-sm rounded-lg border border-red-100">{error}</div>}
              
              <div className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-20 h-20 bg-white rounded-lg border flex items-center justify-center overflow-hidden flex-shrink-0">
                  {selectedProduct.image ? <img src={`http://localhost:5000${selectedProduct.image}`} className="object-cover w-full h-full" alt="Product" /> : <span className="text-xs text-gray-400">No Img</span>}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{selectedProduct.productName}</h4>
                  <p className="text-sm text-gray-500">{selectedProduct.size} | {selectedProduct.color}</p>
                  <p className="font-bold text-primary mt-1">{formatCurrency(isSupplier ? selectedProduct.wholesalePrice : selectedProduct.retailPrice)}</p>
                </div>
              </div>

              {isSupplier && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Warehouse for Delivery</label>
                  <select 
                    value={selectedWarehouseId} 
                    onChange={(e) => setSelectedWarehouseId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="">-- Choose Warehouse --</option>
                    {selectedProduct.Stocks?.map((stock, idx) => (
                      <option key={stock.id || idx} value={stock.Warehouse?.id || ''}>
                        {stock.Warehouse?.name || 'Warehouse'} ({stock.quantity} currently in stock)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <div className="flex items-center">
                  <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 bg-gray-100 rounded-l-lg border border-r-0 hover:bg-gray-200 font-bold text-gray-600">-</button>
                  <input type="number" readOnly value={quantity} className="w-16 h-10 text-center border-y bg-white font-bold" />
                  <button type="button" onClick={() => setQuantity(isSupplier ? quantity + 1 : Math.min(selectedProduct.stock, quantity + 1))} className="w-10 h-10 bg-gray-100 rounded-r-lg border border-l-0 hover:bg-gray-200 font-bold text-gray-600">+</button>
                </div>
                {!isSupplier && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">{selectedProduct.stock} available in stock</p>
                    <div className="mt-4 p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-800 text-sm">
                      <p className="font-medium">🚚 Estimated Delivery:</p>
                      <p>{new Date(new Date().setDate(new Date().getDate() + 7)).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 text-blue-800 p-4 rounded-xl flex justify-between items-center border border-blue-100">
                <span className="font-medium">Total to Pay</span>
                <span className="text-2xl font-black">{formatCurrency((isSupplier ? selectedProduct.wholesalePrice : selectedProduct.retailPrice) * quantity)}</span>
              </div>

              <button type="submit" disabled={orderLoading} className="w-full bg-dark text-white py-4 rounded-xl font-bold hover:bg-primary transition-colors flex items-center justify-center text-lg shadow-lg disabled:opacity-70">
                {orderLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <ShoppingCart className="w-6 h-6 mr-2" />}
                {orderLoading ? 'Processing...' : 'Place Order'}
              </button>
            </form>
          )
        )}
      </Modal>
    </div>
  );
};

export default Catalog;
