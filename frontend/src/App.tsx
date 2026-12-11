import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = "http://localhost:8004";
const ANALYTICS_URL = "http://localhost:8005";

function App() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [transferStatus, setTransferStatus] = useState('');

  const fetchData = async () => {
    try {
      const invRes = await axios.get(`${API_URL}/api/inventory`);
      setInventory(invRes.data);

      const anaRes = await axios.get(`${ANALYTICS_URL}/api/analytics/valuation`);
      setAnalytics(anaRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const triggerTransfer = async () => {
    try {
      setTransferStatus('Transferring...');
      await axios.post(`${API_URL}/api/transfers`, {
        source_warehouse_id: 1,
        dest_warehouse_id: 2,
        product_id: 1,
        quantity: 10
      });
      setTransferStatus('SUCCESS: Transfer Completed!');
      fetchData();
    } catch (err: any) {
      setTransferStatus('ERROR: ' + (err.response?.data?.error || 'Transfer Failed'));
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', background: '#1e1e1e', color: 'white', minHeight: '100vh' }}>
      <h1>Inventory Hub Dashboard</h1>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ flex: 1, background: '#2d2d2d', padding: '20px', borderRadius: '8px' }}>
          <h2>Live Inventory</h2>
          <table style={{ width: '100%', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #555' }}>
                <th>Product</th>
                <th>Warehouse</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #333' }}>
                  <td style={{ padding: '10px 0' }}>{item.product_name}</td>
                  <td>{item.warehouse_name}</td>
                  <td style={{ fontWeight: 'bold', color: item.quantity < 20 ? '#ff6b6b' : '#4caf50' }}>
                    {item.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ flex: 1, background: '#2d2d2d', padding: '20px', borderRadius: '8px' }}>
          <h2>Warehouse Valuation</h2>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }} />
                <Bar dataKey="total_items" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div style={{ background: '#2d2d2d', padding: '20px', borderRadius: '8px' }}>
        <h2>Quick Actions</h2>
        <button 
          onClick={triggerTransfer}
          style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
        >
          Transfer 10 Units (Warehouse 1 to 2)
        </button>
        {transferStatus && <p style={{ marginTop: '10px', color: transferStatus.includes('SUCCESS') ? '#4caf50' : '#ff6b6b' }}>{transferStatus}</p>}
      </div>
    </div>
  );
}

export default App;
