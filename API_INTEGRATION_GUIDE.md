# Real API Integration Guide

This guide shows how to integrate real APIs from Amazon, Zomato, and Flipkart into the price comparison app.

## 🔑 Getting API Keys

### 1. Amazon Product Advertising API

**Steps to get Amazon API keys:**

1. Visit [Amazon Product Advertising API](https://webservices.amazon.com/paapi5/documentation/)
2. Sign up for Amazon Associates program: https://affiliate-program.amazon.in/
3. Create a Product Advertising API account
4. Get your:
   - `Access Key ID`
   - `Secret Access Key` 
   - `Associate Tag`

**Add to .env file:**
```bash
REACT_APP_AMAZON_ACCESS_KEY=your_actual_access_key
REACT_APP_AMAZON_SECRET_KEY=your_actual_secret_key
REACT_APP_AMAZON_PARTNER_TAG=your_actual_associate_tag
```

**Important Notes:**
- Amazon API requires server-side implementation for security
- Direct browser requests are not allowed due to signature requirements
- Consider using RapidAPI as an alternative (see below)

### 2. Zomato API

**Steps to get Zomato API key:**

1. Visit [Zomato Developers](https://developers.zomato.com/api)
2. Create a developer account
3. Generate API key
4. Note: Zomato API v2.1 has limited endpoints

**Add to .env file:**
```bash
REACT_APP_ZOMATO_API_KEY=your_actual_zomato_api_key
```

**Usage Example:**
```javascript
// Get restaurants in a city
const response = await axios.get('https://developers.zomato.com/api/v2.1/search', {
  headers: {
    'user-key': 'YOUR_API_KEY'
  },
  params: {
    entity_id: cityId,
    entity_type: 'city',
    q: searchQuery,
    count: 10
  }
});
```

### 3. Flipkart Affiliate API

**Steps to get Flipkart API credentials:**

1. Visit [Flipkart Affiliate](https://affiliate.flipkart.com/)
2. Sign up for affiliate program
3. Get approved (may take 2-3 days)
4. Access API section to get:
   - `Tracking ID`
   - `API Token`

**Add to .env file:**
```bash
REACT_APP_FLIPKART_TRACKING_ID=your_actual_tracking_id
REACT_APP_FLIPKART_TOKEN=your_actual_api_token
```

## 🚀 Alternative: RapidAPI Integration

For easier integration, use RapidAPI which provides access to multiple APIs:

### Getting RapidAPI Key

1. Visit [RapidAPI](https://rapidapi.com/)
2. Create account
3. Subscribe to APIs:
   - [Amazon Products API](https://rapidapi.com/apidojo/api/amazon-products1/)
   - [Zomato API](https://rapidapi.com/apidojo/api/zomato16/)

**Add to .env file:**
```bash
REACT_APP_RAPIDAPI_KEY=your_actual_rapidapi_key
```

## 🔐 Authentication Implementation

The app includes login modals for each platform:

### Login Flow

1. User clicks search or login button
2. If API requires authentication, login modal appears
3. User enters credentials
4. App authenticates and stores session
5. Real API calls are made with authenticated user

### Manual Login

Users can manually login to platforms by clicking the platform buttons in the search section:

- **Amazon Button**: Login to Amazon account
- **Flipkart Button**: Login to Flipkart affiliate account  
- **Zomato Button**: Login to Zomato account

### Authentication Status

The app shows authentication status in the header:
- 🟢 Green dot: Authenticated with real API
- 🟠 Orange dot: Using demo/mock data

## 📝 API Response Format

### Amazon Products
```javascript
{
  id: "product_id",
  name: "Product Name",
  price: 999,
  originalPrice: 1499,
  rating: 4.2,
  reviews: 1250,
  image: "product_image_url",
  platform: "Amazon",
  seller: "Seller Name",
  delivery: "FREE Delivery",
  discount: "33% off",
  url: "product_url"
}
```

### Zomato Restaurants
```javascript
{
  id: "restaurant_id",
  name: "Food Item from Restaurant",
  price: 250,
  rating: 4.1,
  reviews: 850,
  image: "food_image_url",
  platform: "Zomato",
  restaurant: "Restaurant Name",
  deliveryTime: "30-40 mins",
  deliveryFee: 35,
  url: "restaurant_url"
}
```

### Flipkart Products
```javascript
{
  id: "product_id",
  name: "Product Name",
  price: 799,
  originalPrice: 1299,
  rating: 4.0,
  reviews: 890,
  image: "product_image_url",
  platform: "Flipkart",
  seller: "Seller Name",
  delivery: "FREE delivery",
  discount: "38% off",
  url: "product_url"
}
```

## ⚠️ Important Considerations

### CORS Issues
- Most APIs don't allow direct browser requests
- Use a CORS proxy or backend server
- Current implementation uses `https://api.allorigins.win/get?url=`

### Rate Limits
- Amazon: 1 request per second (free tier)
- Zomato: 1000 requests per day (free tier)
- Flipkart: Varies by affiliate level

### Error Handling
- App gracefully falls back to demo data if APIs fail
- Users see clear authentication prompts
- Error messages guide users to get API keys

## 🛠️ Development Tips

### Testing API Integration

1. Add real API keys to `.env` file
2. Test one platform at a time
3. Check browser console for API responses
4. Verify authentication status in app header

### Production Deployment

1. Use environment variables for API keys
2. Implement server-side API calls for Amazon
3. Set up proper CORS handling
4. Monitor API usage and costs

### Adding New APIs

1. Add API configuration to `apiServices.js`
2. Implement search function following existing pattern
3. Add authentication function if needed
4. Update UI components for new platform

## 📞 Support

If you need help integrating APIs:

1. Check API documentation links above
2. Verify API keys are correctly formatted
3. Test APIs individually using tools like Postman
4. Check browser console for detailed error messages

---

**Note**: This app demonstrates real API integration patterns. For production use, implement proper security measures and server-side API calls where required.
