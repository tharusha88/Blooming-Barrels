import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    // Get order data from navigation state if available
    if (location.state && location.state.orderData) {
      setOrderData(location.state.orderData);
    }
  }, [location.state]);

  const handleContinueShopping = () => {
    navigate('/shop');
  };

  const handleViewOrders = () => {
    navigate('/order-history');
  };

  return (
    <div className="order-success-container">
      <div className="order-success-content">
        <div className="success-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="#4CAF50"/>
            <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        
        <h1 className="success-title">Order Placed Successfully!</h1>
        
        <p className="success-message">
          Thank you for your purchase! Your order has been confirmed and will be processed shortly.
        </p>

        {orderData && (
          <div className="order-details">
            <h3>Order Details</h3>
            <div className="order-info">
              <p><strong>Order ID:</strong> #{orderData.order_id}</p>
              <p><strong>Total Amount:</strong> Rs {orderData.total}</p>
              <p><strong>Status:</strong> <span className="status-confirmed">Confirmed</span></p>
            </div>
          </div>
        )}

        <div className="success-actions">
          <button 
            className="btn-primary" 
            onClick={handleContinueShopping}
          >
            Continue Shopping
          </button>
          <button 
            className="btn-secondary" 
            onClick={handleViewOrders}
          >
            View Order History
          </button>
        </div>

        <div className="next-steps">
          <h3>What's Next?</h3>
          <ul>
            <li>You will receive an email confirmation shortly</li>
            <li>Your order will be processed within 1-2 business days</li>
            <li>You can track your order status in your order history</li>
            <li>For any questions, please contact our customer support</li>
          </ul>
        </div>
      </div>
    </div>
  );
}