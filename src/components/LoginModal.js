import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Button,
  Tabs,
  message,
  Alert,
  Space,
  Typography,
  Divider
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  ShoppingCartOutlined,
  CoffeeOutlined,
  ShopOutlined
} from '@ant-design/icons';
import {
  authenticateAmazon,
  authenticateZomato,
  authenticateFlipkart,
  getAuthStatus
} from '../apiServices';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const LoginModal = ({ visible, onCancel, onSuccess, platform }) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const platformConfig = {
    amazon: {
      title: 'Amazon Account',
      icon: <ShoppingCartOutlined />,
      color: '#ff9900',
      description: 'Login to access real Amazon product data and pricing'
    },
    zomato: {
      title: 'Zomato Account',
      icon: <CoffeeOutlined />,
      color: '#e23744',
      description: 'Login to access real Zomato restaurant and food data'
    },
    flipkart: {
      title: 'Flipkart Affiliate',
      icon: <ShopOutlined />,
      color: '#2874f0',
      description: 'Login to access Flipkart affiliate pricing data'
    }
  };

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      let result;
      switch (platform) {
        case 'amazon':
          result = await authenticateAmazon(values.email, values.password);
          break;
        case 'zomato':
          result = await authenticateZomato(values.email, values.password);
          break;
        case 'flipkart':
          result = await authenticateFlipkart(values.email, values.password);
          break;
        default:
          throw new Error('Invalid platform');
      }

      if (result.success) {
        message.success(result.message);
        form.resetFields();
        onSuccess && onSuccess(platform);
        onCancel();
      } else {
        message.error(result.message);
      }
    } catch (error) {
      message.error(`Login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = () => {
    message.info(`Using demo data for ${platformConfig[platform]?.title}. Login for real data.`);
    onCancel();
  };

  const config = platformConfig[platform] || platformConfig.amazon;

  return (
    <Modal
      title={
        <Space>
          {config.icon}
          <span>Login to {config.title}</span>
        </Space>
      }
      visible={visible}
      onCancel={onCancel}
      footer={null}
      width={450}
    >
      <div style={{ padding: '0 0 20px 0' }}>
        <Alert
          message="Authentication Required"
          description={config.description}
          type="info"
          showIcon
          style={{ marginBottom: 20 }}
        />

        <Form
          form={form}
          name="login"
          onFinish={handleLogin}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Enter your email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter your password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 10 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ backgroundColor: config.color, borderColor: config.color }}
            >
              Login to {config.title}
            </Button>
          </Form.Item>
        </Form>

        <Divider>or</Divider>

        <Button
          type="default"
          onClick={handleGuestAccess}
          block
          style={{ marginTop: 10 }}
        >
          Continue with Demo Data
        </Button>

        <div style={{ marginTop: 15, textAlign: 'center' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            Don't have an account? 
            <a 
              href={
                platform === 'amazon' ? 'https://www.amazon.in/ap/register' :
                platform === 'zomato' ? 'https://www.zomato.com/register' :
                'https://www.flipkart.com/account/sign-up'
              }
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginLeft: 5 }}
            >
              Create one here
            </a>
          </Text>
        </div>
      </div>
    </Modal>
  );
};

export default LoginModal;
