import React, { useState, useEffect } from 'react';
import {
  Layout,
  Menu,
  Card,
  Table,
  Button,
  Form,
  Input,
  Select,
  Modal,
  Tag,
  Space,
  Row,
  Col,
  Avatar,
  Typography,
  message,
  Spin,
  Empty,
  Image,
  Rate,
  Badge,
  Divider,
  Tooltip,
  Alert
} from 'antd';
import {
  ShoppingCartOutlined,
  CarOutlined,
  CoffeeOutlined,
  SearchOutlined,
  DollarOutlined,
  StarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  ShopOutlined
} from '@ant-design/icons';
import axios from 'axios';
import './App.css';
import {
  searchAmazonProducts,
  searchFlipkartProducts,
  searchMyntraProducts,
  searchSwiggyFood,
  searchZomatoFood,
  searchFoodPandaFood,
  searchUberRides,
  searchOlaRides,
  searchRapidoRides,
  getCoordinates,
  getAuthStatus
} from './apiServices';
import LoginModal from './components/LoginModal';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedMenuKey, setSelectedMenuKey] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [form] = Form.useForm();

  // Location state for taxi comparison
  const [userLocation, setUserLocation] = useState({ lat: 28.6139, lng: 77.2090 }); // Default: Delhi
  const [destination, setDestination] = useState('');

  const menuItems = [
    {
      key: '1',
      icon: <ShoppingCartOutlined />,
      label: 'Products',
    },
    {
      key: '2',
      icon: <CoffeeOutlined />,
      label: 'Food Delivery',
    },
    {
      key: '3',
      icon: <CarOutlined />,
      label: 'Taxi/Ride',
    }
  ];

  // Location state for geocoding
  const [currentLocation, setCurrentLocation] = useState('Delhi, India');
  const [apiStatus, setApiStatus] = useState({
    amazon: 'unknown',
    flipkart: 'unknown',
    myntra: 'unknown',
    swiggy: 'unknown',
    zomato: 'unknown',
    foodpanda: 'unknown',
    uber: 'unknown',
    ola: 'unknown',
    rapido: 'unknown'
  });

  // Authentication state
  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [loginPlatform, setLoginPlatform] = useState('');
  const [authStatus, setAuthStatus] = useState(getAuthStatus());

  // Get user's current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const coords = await getCoordinates(`${position.coords.latitude},${position.coords.longitude}`);
            setCurrentLocation(coords.formatted);
            message.success('Location updated successfully!');
          } catch (error) {
            message.error('Could not get location name');
          }
        },
        (error) => {
          message.error('Location access denied. Please enter manually.');
        }
      );
    } else {
      message.error('Geolocation is not supported by this browser.');
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      message.warning('Please enter a search term');
      return;
    }

    setLoading(true);
    setSearchResults([]);

    try {
      let results = [];
      
      message.info('Searching across multiple platforms...');

      if (selectedMenuKey === '1') {
        // Products search using real APIs with authentication handling
        const searchPromises = [
          searchAmazonProducts(searchQuery).catch(err => {
            console.warn('Amazon API failed:', err.message);
            if (err.message.includes('authentication required')) {
              setLoginPlatform('amazon');
              setLoginModalVisible(true);
            }
            return [];
          }),
          searchFlipkartProducts(searchQuery).catch(err => {
            console.warn('Flipkart API failed:', err.message);
            if (err.message.includes('authentication required')) {
              setLoginPlatform('flipkart');
              setLoginModalVisible(true);
            }
            return [];
          }),
          searchMyntraProducts(searchQuery).catch(err => {
            console.warn('Myntra API failed:', err.message);
            return [];
          })
        ];
        
        const [amazonResults, flipkartResults, myntraResults] = await Promise.all(searchPromises);
        results = [...amazonResults, ...flipkartResults, ...myntraResults];
        
      } else if (selectedMenuKey === '2') {
        // Food search using real APIs with authentication handling
        const searchPromises = [
          searchSwiggyFood(searchQuery, currentLocation).catch(err => {
            console.warn('Swiggy API failed:', err.message);
            return [];
          }),
          searchZomatoFood(searchQuery, currentLocation).catch(err => {
            console.warn('Zomato API failed:', err.message);
            if (err.message.includes('authentication required')) {
              setLoginPlatform('zomato');
              setLoginModalVisible(true);
            }
            return [];
          }),
          searchFoodPandaFood(searchQuery).catch(err => {
            console.warn('FoodPanda API failed:', err.message);
            return [];
          })
        ];
        
        const [swiggyResults, zomatoResults, foodPandaResults] = await Promise.all(searchPromises);
        results = [...swiggyResults, ...zomatoResults, ...foodPandaResults];
        
      } else if (selectedMenuKey === '3') {
        // Ride search using real APIs
        if (!destination.trim()) {
          message.warning('Please enter a destination');
          setLoading(false);
          return;
        }
        
        try {
          // Get coordinates for current location and destination
          const [currentCoords, destCoords] = await Promise.all([
            getCoordinates(currentLocation),
            getCoordinates(destination)
          ]);
          
          const ridePromises = [
            searchRapidoRides(currentLocation, destination).catch(err => {
              console.warn('Rapido API failed:', err.message);
              return [];
            }),
            searchOlaRides(currentCoords.lat, currentCoords.lng, destCoords.lat, destCoords.lng).catch(err => {
              console.warn('Ola API failed:', err.message);
              return [];
            }),
            searchUberRides(currentCoords.lat, currentCoords.lng, destCoords.lat, destCoords.lng).catch(err => {
              console.warn('Uber API failed:', err.message);
              return [];
            })
          ];
          
          const [rapidoResults, olaResults, uberResults] = await Promise.all(ridePromises);
          results = [...rapidoResults, ...olaResults, ...uberResults];
          
        } catch (geoError) {
          message.warning('Could not get location coordinates. Using default location.');
          // Fallback to mock data with default coordinates
          const ridePromises = [
            searchRapidoRides(currentLocation, destination),
            searchOlaRides(28.6139, 77.2090, 28.7041, 77.1025),  // Delhi coordinates
            searchUberRides(28.6139, 77.2090, 28.7041, 77.1025)
          ];
          
          const [rapidoResults, olaResults, uberResults] = await Promise.all(ridePromises);
          results = [...rapidoResults, ...olaResults, ...uberResults];
        }
      }

      // Filter out empty results
      results = results.filter(result => result && result.id);

      // Sort by price (lowest first)
      if (selectedMenuKey === '2') {
        // For food, sort by total price (including delivery fee)
        results.sort((a, b) => (a.price + (a.deliveryFee || 0)) - (b.price + (b.deliveryFee || 0)));
      } else {
        // For products and rides, sort by base price
        results.sort((a, b) => a.price - b.price);
      }
      
      setSearchResults(results);
      
      if (results.length > 0) {
        message.success(`Found ${results.length} results across platforms!`);
      } else {
        message.warning('No results found. APIs might be unavailable or require authentication.');
      }
      
    } catch (error) {
      console.error('Search error:', error);
      message.error(`Search failed: ${error.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const getBestDeal = () => {
    if (searchResults.length === 0) return null;
    return searchResults[0]; // First item is cheapest due to sorting
  };

  const getProductColumns = () => [
    {
      title: 'Product',
      key: 'product',
      render: (_, record) => (
        <Space>
          <Image 
            width={60} 
            height={60} 
            src={record.image} 
            style={{ borderRadius: 8 }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
          />
          <div>
            <Text strong style={{ fontSize: '14px' }}>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              by {record.seller}
            </Text>
            <br />
            <Rate disabled defaultValue={record.rating} style={{ fontSize: '12px' }} />
            <Text type="secondary" style={{ fontSize: '11px', marginLeft: 4 }}>
              ({record.reviews})
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Platform',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform) => (
        <Tag color={platform === 'Amazon' ? 'orange' : platform === 'Flipkart' ? 'blue' : 'purple'}>
          {platform}
        </Tag>
      ),
    },
    {
      title: 'Price',
      key: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (_, record) => (
        <div>
          <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
            ₹{record.price}
          </Text>
          {record.originalPrice && (
            <>
              <br />
              <Text delete type="secondary" style={{ fontSize: '12px' }}>
                ₹{record.originalPrice}
              </Text>
              <Tag color="red" style={{ marginLeft: 4, fontSize: '10px' }}>
                {record.discount}
              </Tag>
            </>
          )}
        </div>
      ),
    },
    {
      title: 'Delivery',
      dataIndex: 'delivery',
      key: 'delivery',
      render: (delivery) => (
        <Text style={{ fontSize: '12px' }}>
          <ClockCircleOutlined style={{ marginRight: 4 }} />
          {delivery}
        </Text>
      ),
    }
  ];

  const getFoodColumns = () => [
    {
      title: 'Food Item',
      key: 'food',
      render: (_, record) => (
        <Space>
          <Image 
            width={60} 
            height={60} 
            src={record.image} 
            style={{ borderRadius: 8 }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
          />
          <div>
            <Text strong style={{ fontSize: '14px' }}>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              <ShopOutlined style={{ marginRight: 4 }} />
              {record.restaurant}
            </Text>
            <br />
            <Rate disabled defaultValue={record.rating} style={{ fontSize: '12px' }} />
            <Text type="secondary" style={{ fontSize: '11px', marginLeft: 4 }}>
              ({record.reviews})
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Platform',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform) => (
        <Tag color={platform === 'Swiggy' ? 'orange' : platform === 'Zomato' ? 'red' : 'pink'}>
          {platform}
        </Tag>
      ),
    },
    {
      title: 'Total Price',
      key: 'totalPrice',
      sorter: (a, b) => (a.price + a.deliveryFee) - (b.price + b.deliveryFee),
      render: (_, record) => (
        <div>
          <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
            ₹{record.price + record.deliveryFee}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: '11px' }}>
            Food: ₹{record.price} + Delivery: ₹{record.deliveryFee}
          </Text>
        </div>
      ),
    },
    {
      title: 'Delivery Time',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      render: (time) => (
        <Text style={{ fontSize: '12px' }}>
          <ClockCircleOutlined style={{ marginRight: 4 }} />
          {time}
        </Text>
      ),
    }
  ];

  const getRideColumns = () => [
    {
      title: 'Ride Type',
      key: 'ride',
      render: (_, record) => (
        <div>
          <Text strong style={{ fontSize: '14px' }}>{record.type}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            <CarOutlined style={{ marginRight: 4 }} />
            {record.vehicleType}
          </Text>
          <br />
          <Rate disabled defaultValue={record.driverRating} style={{ fontSize: '12px' }} />
        </div>
      ),
    },
    {
      title: 'Platform',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform) => (
        <Tag color={platform === 'Rapido' ? 'green' : platform === 'Ola' ? 'yellow' : 'black'}>
          {platform}
        </Tag>
      ),
    },
    {
      title: 'Fare',
      key: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (_, record) => (
        <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
          ₹{record.price}
        </Text>
      ),
    },
    {
      title: 'Time & Distance',
      key: 'timeDistance',
      render: (_, record) => (
        <div>
          <Text style={{ fontSize: '12px' }}>
            <ClockCircleOutlined style={{ marginRight: 4 }} />
            {record.estimatedTime}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: '11px' }}>
            <EnvironmentOutlined style={{ marginRight: 4 }} />
            {record.distance}
          </Text>
        </div>
      ),
    }
  ];

  const getSearchPlaceholder = () => {
    switch (selectedMenuKey) {
      case '1':
        return 'Search for products (e.g., iPhone, Laptop, Shoes)';
      case '2':
        return 'Search for food (e.g., Pizza, Burger, Biryani)';
      case '3':
        return 'Current location to destination';
      default:
        return 'Search...';
    }
  };

  const getColumns = () => {
    switch (selectedMenuKey) {
      case '1':
        return getProductColumns();
      case '2':
        return getFoodColumns();
      case '3':
        return getRideColumns();
      default:
        return [];
    }
  };

  const renderContent = () => {
    const bestDeal = getBestDeal();
    
    const getPageTitle = () => {
      switch (selectedMenuKey) {
        case '1':
          return 'Product Price Comparison';
        case '2':
          return 'Food Delivery Comparison';
        case '3':
          return 'Ride Price Comparison';
        default:
          return 'Price Comparison';
      }
    };

    const getPageDescription = () => {
      switch (selectedMenuKey) {
        case '1':
          return 'Compare prices across Amazon, Flipkart, and Myntra';
        case '2':
          return 'Compare food delivery prices from Swiggy, Zomato, and FoodPanda';
        case '3':
          return 'Compare ride fares from Rapido, Ola, and Uber';
        default:
          return 'Find the best deals across multiple platforms';
      }
    };

    return (
      <div>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <Title level={2}>{getPageTitle()}</Title>
          <Text type="secondary">{getPageDescription()}</Text>
        </div>

        {/* Search Section */}
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={16}>
            <Col span={selectedMenuKey === '3' ? 8 : 16}>
              <Input.Search
                size="large"
                placeholder={getSearchPlaceholder()}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSearch={handleSearch}
                loading={loading}
                enterButton={
                  <Button type="primary" icon={<SearchOutlined />}>
                    {selectedMenuKey === '3' ? 'Find Rides' : 'Compare Prices'}
                  </Button>
                }
              />
            </Col>
            {selectedMenuKey === '3' && (
              <>
                <Col span={3}>
                  <Input
                    size="large"
                    placeholder="Current location"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    prefix={<EnvironmentOutlined />}
                  />
                </Col>
                <Col span={1}>
                  <Button 
                    size="large" 
                    icon={<EnvironmentOutlined />} 
                    onClick={getCurrentLocation}
                    title="Get current location"
                  />
                </Col>
                <Col span={4}>
                  <Input
                    size="large"
                    placeholder="Enter destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    prefix={<EnvironmentOutlined />}
                  />
                </Col>
              </>
            )}
            <Col span={6}>
             
            </Col>
            <Col span={2}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {selectedMenuKey === '1' && (
                  <>
                    <Button 
                      size="small" 
                      type={authStatus.amazon.authenticated ? 'primary' : 'default'}
                      icon={<ShoppingCartOutlined />}
                      onClick={() => {
                        setLoginPlatform('amazon');
                        setLoginModalVisible(true);
                      }}
                      style={{ width: '100%' }}
                    >
                      Amazon
                    </Button>
                    <Button 
                      size="small" 
                      type={authStatus.flipkart.authenticated ? 'primary' : 'default'}
                      icon={<ShopOutlined />}
                      onClick={() => {
                        setLoginPlatform('flipkart');
                        setLoginModalVisible(true);
                      }}
                      style={{ width: '100%' }}
                    >
                      Flipkart
                    </Button>
                  </>
                )}
                {selectedMenuKey === '2' && (
                  <Button 
                    size="small" 
                    type={authStatus.zomato.authenticated ? 'primary' : 'default'}
                    icon={<CoffeeOutlined />}
                    onClick={() => {
                      setLoginPlatform('zomato');
                      setLoginModalVisible(true);
                    }}
                    style={{ width: '100%' }}
                  >
                    Zomato
                  </Button>
                )}
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Best Deal Banner */}
        {bestDeal && (
          <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
            <div style={{ color: 'white' }}>
              <Title level={3} style={{ color: 'white', marginBottom: 8 }}>
                🏆 Best Deal Found!
              </Title>
              <Row align="middle">
                <Col span={18}>
                  <Space size="large">
                    {bestDeal.image && (
                      <Image 
                        width={80} 
                        height={80} 
                        src={bestDeal.image} 
                        style={{ borderRadius: 8 }}
                      />
                    )}
                    <div>
                      <Text strong style={{ color: 'white', fontSize: '18px' }}>
                        {bestDeal.name || bestDeal.type}
                      </Text>
                      <br />
                      <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                        {selectedMenuKey === '1' && `by ${bestDeal.seller} on ${bestDeal.platform}`}
                        {selectedMenuKey === '2' && `from ${bestDeal.restaurant} via ${bestDeal.platform}`}
                        {selectedMenuKey === '3' && `${bestDeal.platform} - ${bestDeal.vehicleType}`}
                      </Text>
                    </div>
                  </Space>
                </Col>
                <Col span={6} style={{ textAlign: 'right' }}>
                  <Title level={2} style={{ color: '#52c41a', margin: 0 }}>
                    ₹{selectedMenuKey === '2' ? bestDeal.price + bestDeal.deliveryFee : bestDeal.price}
                  </Title>
                  {selectedMenuKey === '1' && bestDeal.discount && (
                    <Tag color="red" style={{ marginTop: 4 }}>{bestDeal.discount}</Tag>
                  )}
                </Col>
              </Row>
            </div>
          </Card>
        )}

        {/* Enhanced API Status Indicators */}
        {searchResults.length > 0 && (
          <Card style={{ marginBottom: 16 }} size="small">
            <Row justify="space-between" align="middle">
              <Col>
                <Text strong>Data Sources: </Text>
                <Space>
                  {selectedMenuKey === '1' && (
                    <>
                      <Tag color={searchResults.some(r => r.platform === 'Amazon' && r.isReal) ? 'green' : 
                                  searchResults.some(r => r.platform === 'Amazon') ? 'orange' : 'red'}>
                        Amazon {searchResults.some(r => r.platform === 'Amazon' && r.isReal) ? '🔴 Live' : 
                                searchResults.some(r => r.platform === 'Amazon') ? '🟡 Demo' : '✗'}
                      </Tag>
                      <Tag color={searchResults.some(r => r.platform === 'Flipkart' && r.isReal) ? 'green' : 
                                  searchResults.some(r => r.platform === 'Flipkart') ? 'orange' : 'red'}>
                        Flipkart {searchResults.some(r => r.platform === 'Flipkart' && r.isReal) ? '🔴 Live' : 
                                  searchResults.some(r => r.platform === 'Flipkart') ? '🟡 Demo' : '✗'}
                      </Tag>
                      <Tag color={searchResults.some(r => r.platform === 'Myntra') ? 'orange' : 'red'}>
                        Myntra {searchResults.some(r => r.platform === 'Myntra') ? '🟡 Demo' : '✗'}
                      </Tag>
                    </>
                  )}
                </Space>
              </Col>
              <Col>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  🔴 Live Data | 🟡 Demo Data | ✗ Unavailable
                </Text>
              </Col>
            </Row>
          </Card>
        )}

        {/* Legacy API Status (for food and rides) */}
        {searchResults.length > 0 && selectedMenuKey !== '1' && (
          <Card style={{ marginBottom: 16 }} size="small">
            <Text strong>API Status: </Text>
            <Space>
              {selectedMenuKey === '2' && (
                <>
                  <Tag color={searchResults.some(r => r.platform === 'Swiggy') ? 'green' : 'red'}>
                    Swiggy {searchResults.some(r => r.platform === 'Swiggy') ? '✓' : '✗'}
                  </Tag>
                  <Tag color={searchResults.some(r => r.platform === 'Zomato') ? 'green' : 'red'}>
                    Zomato {searchResults.some(r => r.platform === 'Zomato') ? '✓' : '✗'}
                  </Tag>
                  <Tag color={searchResults.some(r => r.platform === 'FoodPanda') ? 'green' : 'red'}>
                    FoodPanda {searchResults.some(r => r.platform === 'FoodPanda') ? '✓' : '✗'}
                  </Tag>
                </>
              )}
              {selectedMenuKey === '3' && (
                <>
                  <Tag color={searchResults.some(r => r.platform === 'Rapido') ? 'green' : 'red'}>
                    Rapido {searchResults.some(r => r.platform === 'Rapido') ? '✓' : '✗'}
                  </Tag>
                  <Tag color={searchResults.some(r => r.platform === 'Ola') ? 'green' : 'red'}>
                    Ola {searchResults.some(r => r.platform === 'Ola') ? '✓' : '✗'}
                  </Tag>
                  <Tag color={searchResults.some(r => r.platform === 'Uber') ? 'green' : 'red'}>
                    Uber {searchResults.some(r => r.platform === 'Uber') ? '✓' : '✗'}
                  </Tag>
                </>
              )}
            </Space>
          </Card>
        )}

        {/* Results */}
        <Card title={`Results (${searchResults.length})`}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
              <Spin size="large" />
              <div style={{ marginTop: 16 }}>
                <Text>Searching across multiple platforms...</Text>
              </div>
            </div>
          ) : searchResults.length > 0 ? (
            <Table 
              columns={getColumns()} 
              dataSource={searchResults} 
              rowKey="id"
              pagination={{ pageSize: 10, showSizeChanger: true }}
              scroll={{ x: 1000 }}
              rowClassName={(record, index) => index === 0 ? 'best-deal-row' : ''}
            />
          ) : (
            <Empty 
              description={
                <span>
                  No results yet. Use the search above to compare prices across platforms.
                </span>
              }
            />
          )}
        </Card>
      </div>
    );
  };

  // Handle successful login
  const handleLoginSuccess = (platform) => {
    setAuthStatus(getAuthStatus());
    message.success(`Successfully authenticated with ${platform}!`);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div style={{ 
          height: 32, 
          margin: 16, 
          background: 'rgba(255, 255, 255, 0.3)',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold'
        }}>
          {collapsed ? '₹' : 'PriceCompare'}
        </div>
        <Menu
          theme="dark"
          defaultSelectedKeys={['1']}
          selectedKeys={[selectedMenuKey]}
          mode="inline"
          items={menuItems}
          onClick={({ key }) => setSelectedMenuKey(key)}
        />
      </Sider>
      
      <Layout>
        <Header style={{ 
          padding: '0 24px', 
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,21,41,.08)'
        }}>
          <Title level={4} style={{ margin: 0 }}>
            <DollarOutlined style={{ marginRight: 8, color: '#52c41a' }} />
            PriceCompare India
          </Title>
          <Space>
            <Text type="secondary">Find the best deals across platforms</Text>
            {/* Authentication Status Indicators */}
            <Space size="small">
              <Tooltip title={authStatus.amazon.authenticated ? 'Amazon: Authenticated' : 'Amazon: Demo Mode'}>
                <Badge dot color={authStatus.amazon.authenticated ? 'green' : 'orange'}>
                  <ShoppingCartOutlined style={{ color: authStatus.amazon.authenticated ? '#52c41a' : '#faad14' }} />
                </Badge>
              </Tooltip>
              <Tooltip title={authStatus.zomato.authenticated ? 'Zomato: Authenticated' : 'Zomato: Demo Mode'}>
                <Badge dot color={authStatus.zomato.authenticated ? 'green' : 'orange'}>
                  <CoffeeOutlined style={{ color: authStatus.zomato.authenticated ? '#52c41a' : '#faad14' }} />
                </Badge>
              </Tooltip>
              <Tooltip title={authStatus.flipkart.authenticated ? 'Flipkart: Authenticated' : 'Flipkart: Demo Mode'}>
                <Badge dot color={authStatus.flipkart.authenticated ? 'green' : 'orange'}>
                  <ShopOutlined style={{ color: authStatus.flipkart.authenticated ? '#52c41a' : '#faad14' }} />
                </Badge>
              </Tooltip>
            </Space>
            <Avatar style={{ backgroundColor: '#1890ff' }}>PC</Avatar>
          </Space>
        </Header>
        
        <Content style={{ 
          margin: '24px', 
          padding: 24, 
          minHeight: 280,
          background: '#f0f2f5'
        }}>
          {renderContent()}
        </Content>
      </Layout>

      {/* Login Modal */}
      <LoginModal
        visible={loginModalVisible}
        platform={loginPlatform}
        onCancel={() => setLoginModalVisible(false)}
        onSuccess={handleLoginSuccess}
      />

    </Layout>
  );
};

export default App;
