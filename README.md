# 🛒 PriceCompare India - Real API Integration

A comprehensive React application using Ant Design that compares prices for products, food delivery, and ride services across top Indian platforms with **real API integrations** and user authentication.

## Features

### 🛒 **Product Price Comparison**
- Compare prices across **Amazon**, **Flipkart**, and **Myntra**
- Real-time price updates and discount information
- Product ratings and reviews display
- Delivery time and cost comparison
- Best deal highlighting

### 🍕 **Food Delivery Comparison**
- Compare food prices from **Swiggy**, **Zomato**, and **FoodPanda**
- Total cost calculation including delivery fees
- Restaurant ratings and delivery time
- Real-time availability checking
- Best value meal identification

### � **Ride Price Comparison**
- Compare ride fares from **Rapido**, **Ola**, and **Uber**
- Multiple vehicle type options (Bike, Auto, Car)
- Estimated time and distance calculation
- Driver ratings and platform reliability
- Cheapest ride option highlighting

### 🎨 **Modern UI/UX**
- Clean, professional design using Ant Design
- Responsive layout for all devices
- Dark theme sidebar navigation
- Real-time search and filtering
- Visual price comparison with best deal banners

### 🔧 **Ant Design Components Used**
- **Layout**: Layout, Header, Sider, Content
- **Navigation**: Menu with category icons
- **Data Display**: Table, Card, Tag, Image, Rate, Badge
- **Data Entry**: Input.Search, Select with location
- **Feedback**: Alert, Message, Spin, Empty
- **General**: Button, Space, Row, Col, Typography, Tooltip

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

## Project Structure

```
src/
├── App.js          # Main price comparison component
├── App.css         # Custom styles and platform-specific themes
├── index.js        # React app entry point
└── ...
```

## Platforms Integrated

### 🛒 **E-Commerce Platforms**
- **Amazon India** - Product search with Prime delivery options
- **Flipkart** - Wide range of products with Plus membership benefits
- **Myntra** - Fashion and lifestyle products with express delivery

### 🍕 **Food Delivery Platforms**
- **Swiggy** - Restaurant delivery with Swiggy One options
- **Zomato** - Food ordering with Zomato Pro benefits
- **FoodPanda** - Quick food delivery across cities

### 🚗 **Ride Sharing Platforms**
- **Rapido** - Bike and auto rides for quick transport
- **Ola** - Cars, autos, and bikes with various categories
- **Uber** - Premium and economy ride options

## Key Features Implemented

### 1. **Multi-Platform Search**
- Simultaneous API calls to multiple platforms
- Real-time price comparison across services
- Best deal identification and highlighting
- Platform-specific feature comparison

### 2. **Smart Price Analysis**
- Lowest price detection with visual indicators
- Total cost calculation including fees
- Discount and offer highlighting
- Price sorting and filtering options

### 3. **Location-Based Services**
- GPS location detection for accurate ride pricing
- City-specific food delivery options
- Regional product availability checking
- Distance-based fare calculations

### 4. **Responsive Design**
- Mobile-optimized for on-the-go comparisons
- Touch-friendly interface for mobile users
- Adaptive layouts for different screen sizes
- Fast loading with optimized API calls

## Customization

### Theme Customization
The app uses Ant Design's default theme with custom CSS overrides in `App.css`. You can customize:
- Colors and branding
- Component spacing and sizing
- Animation effects
- Responsive breakpoints

### Adding New Features
The modular structure makes it easy to add:
- New menu items and pages
- Additional task fields
- Different chart types
- User authentication
- Real-time updates with WebSocket

## Technologies Used

- **React 18** - Modern React with hooks
- **Ant Design 5** - Enterprise-class UI design language
- **Day.js** - Lightweight date manipulation library
- **CSS3** - Custom styling and animations

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License.

---

**Built with ❤️ using React and Ant Design**
