
import { useMemo, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  MenuItem,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  IconButton
} from "@mui/material";

import {
  Dashboard as DashboardIcon,
  ShoppingBag,
  People,
  AccountBalanceWallet,
  TrendingUp,
  NotificationsNone,
  Search,
  CalendarMonth,
  Download,
  Inventory,
  Menu as MenuIcon
} from "@mui/icons-material";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { orders, statusColors } from "./data";
import StatCard from "./statCard";
import "./App.css";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);

function App() {
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Apply filters
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const categoryMatch =
        category === "All" || order.category === category;

      const statusMatch =
        status === "All" || order.status === status;

      const startMatch =
        !startDate || order.date >= startDate;

      const endMatch =
        !endDate || order.date <= endDate;

      return (
        categoryMatch &&
        statusMatch &&
        startMatch &&
        endMatch
      );
    });
  }, [category, status, startDate, endDate]);

  // Dashboard statistics
  const revenue = filteredOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.amount, 0);

  const sales = filteredOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.quantity, 0);

  const totalOrders = filteredOrders.length;

  const customers = new Set(
    filteredOrders.map((o) => o.email)
  ).size;

  // Chart data
  const trendData = useMemo(() => {
    const grouped = {};

    filteredOrders
      .filter((o) => o.status !== "Cancelled")
      .forEach((order) => {
        const date = order.date.slice(5);

        if (!grouped[date]) {
          grouped[date] = {
            date,
            revenue: 0,
            sales: 0
          };
        }

        grouped[date].revenue += order.amount;
        grouped[date].sales += order.quantity;
      });

    return Object.values(grouped).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [filteredOrders]);

  const statusData = [
    "Completed",
    "Processing",
    "Pending",
    "Cancelled"
  ].map((name) => ({
    name,
    value: filteredOrders.filter(
      (o) => o.status === name
    ).length
  }));

  const recentOrders = [...filteredOrders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  // Download filtered order data
  const downloadCSV = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Product",
      "Category",
      "Quantity",
      "Amount",
      "Status",
      "Date"
    ];

    const rows = filteredOrders.map((o) => [
      o.id,
      o.customer,
      o.product,
      o.category,
      o.quantity,
      o.amount,
      o.status,
      o.date
    ]);

    const csv = [
      headers,
      ...rows
    ].map((row) =>
      row.map((value) =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "orders-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const menuItems = [
    { name: "Overview", icon: <DashboardIcon /> },
    { name: "Orders", icon: <ShoppingBag /> },
    { name: "Products", icon: <Inventory /> },
    { name: "Customers", icon: <People /> }
  ];

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-logo">O</div>
          <div>
            <h2>OrderFlow</h2>
            <span>ANALYTICS</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <div className="menu-list">
          {menuItems.map((item, index) => (
            <div
              key={item.name}
              className={`menu-item ${index === 0 ? "active" : ""}`}
            >
              {item.icon}
              <span>{item.name}</span>
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <Avatar sx={{ bgcolor: "#7865F8" }}>
              A
            </Avatar>
            <div>
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="topbar">

          <div className="header-left">
            <IconButton
              className="mobile-menu"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <MenuIcon />
            </IconButton>

            <div>
              <h1>Dashboard Overview</h1>
              <p>Welcome back! Here's your business performance.</p>
            </div>
          </div>

          <div className="header-actions">
            <IconButton className="notification">
              <NotificationsNone />
            </IconButton>

            <div className="header-profile">
              <Avatar sx={{ bgcolor: "#7865F8" }}>
                A
              </Avatar>
              <div>
                <strong>Admin User</strong>
                <small>Super Admin</small>
              </div>
            </div>
          </div>

        </header>

        {/* FILTERS */}
        <section className="filter-section">

          <div className="filter-heading">
            <div>
              <h3>Business Analytics</h3>
              <p>Monitor your sales and order performance</p>
            </div>
            <Button
              className="export-btn"
              variant="contained"
              startIcon={<Download />}
              onClick={downloadCSV}
            >
              Export Report
            </Button>
          </div>

          <div className="filters">

            <div className="filter-control">
              <label>From Date</label>
              <TextField
                type="date"
                size="small"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </div>

            <div className="filter-control">
              <label>To Date</label>
              <TextField
                type="date"
                size="small"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                inputProps={{
                  min: startDate || undefined
                }}
              />
            </div>

            <div className="filter-control">
              <label>Category</label>
              <TextField
                select
                size="small"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <MenuItem value="All">All Categories</MenuItem>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Fashion">Fashion</MenuItem>
                <MenuItem value="Home">Home</MenuItem>
              </TextField>
            </div>

            <div className="filter-control">
              <label>Order Status</label>
              <TextField
                select
                size="small"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </div>

            <Button
              className="reset-btn"
              onClick={() => {
                setCategory("All");
                setStatus("All");
                setStartDate("");
                setEndDate("");
              }}
            >
              Reset Filters
            </Button>

          </div>
        </section>

        {/* STATISTICS WIDGETS */}
        <section className="stats-grid">

          <StatCard
            title="Total Revenue"
            value={formatMoney(revenue)}
            subtitle="From active orders"
            growth="↗ Revenue"
            icon={AccountBalanceWallet}
            color="#8B75F9"
          />

          <StatCard
            title="Total Sales"
            value={sales.toLocaleString("en-IN")}
            subtitle="Units sold"
            growth="↗ Sales"
            icon={TrendingUp}
            color="#20BFA9"
          />

          <StatCard
            title="Total Orders"
            value={totalOrders.toLocaleString("en-IN")}
            subtitle="All order statuses"
            growth="↗ Orders"
            icon={ShoppingBag}
            color="#F5A623"
          />

          <StatCard
            title="Total Customers"
            value={customers.toLocaleString("en-IN")}
            subtitle="Unique customers"
            growth="↗ Customers"
            icon={People}
            color="#EC6CA5"
          />

        </section>

        {/* CHARTS */}
        <section className="charts-grid">

          {/* LINE CHART */}
          <Card className="chart-card" elevation={0}>
            <CardContent>

              <div className="chart-heading">
                <div>
                  <h3>Revenue & Sales Trend</h3>
                  <p>Performance over time</p>
                </div>
                <Chip label="Filtered Data" size="small" />
              </div>

              <div className="line-chart">
                {trendData.length === 0 ? (
                  <div className="empty-state">
                    No data available for selected filters.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E9EAF2"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="date"
                        stroke="#999"
                        tick={{ fontSize: 12 }}
                      />

                      <YAxis
                        yAxisId="left"
                        stroke="#8B75F9"
                        tickFormatter={(v) =>
                          `${v / 1000}k`
                        }
                      />

                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#20BFA9"
                      />

                      <Tooltip
                        formatter={(value, name) => [
                          name === "Revenue"
                            ? formatMoney(value)
                            : value,
                          name
                        ]}
                      />

                      <Legend />

                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#8B75F9"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 7 }}
                      />

                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="sales"
                        name="Sales"
                        stroke="#20BFA9"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 7 }}
                      />

                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

            </CardContent>
          </Card>

          {/* PIE CHART */}
          <Card className="chart-card pie-card" elevation={0}>
            <CardContent>

              <div className="chart-heading">
                <div>
                  <h3>Order Status</h3>
                  <p>Orders by current status</p>
                </div>
              </div>

              <div className="pie-chart">
                {totalOrders === 0 ? (
                  <div className="empty-state">
                    No orders available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={4}
                        cornerRadius={5}
                      >
                        {statusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={statusColors[entry.name]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />

                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="status-summary">
                {statusData.map((item) => (
                  <div className="status-item" key={item.name}>
                    <span>
                      <i
                        style={{
                          background: statusColors[item.name]
                        }}
                      />
                      {item.name}
                    </span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>

            </CardContent>
          </Card>

        </section>

        {/* RECENT ORDERS */}
        <section className="orders-section">

          <div className="orders-heading">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest transactions from your store</p>
            </div>

            <Button
              className="view-all-btn"
              onClick={() => window.scrollTo({
                top: document.body.scrollHeight,
                behavior: "smooth"
              })}
            >
              View Orders
            </Button>
          </div>

          <TableContainer
            component={Paper}
            className="orders-table"
            elevation={0}
          >

            <Table>

              <TableHead>
                <TableRow>
                  <TableCell>ORDER ID</TableCell>
                  <TableCell>CUSTOMER</TableCell>
                  <TableCell>PRODUCT</TableCell>
                  <TableCell>CATEGORY</TableCell>
                  <TableCell>AMOUNT</TableCell>
                  <TableCell>DATE</TableCell>
                  <TableCell>STATUS</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>

                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <TableRow key={order.id} hover>

                      <TableCell>
                        <strong className="order-id">
                          {order.id}
                        </strong>
                      </TableCell>

                      <TableCell>
                        <div className="customer-cell">
                          <Avatar
                            sx={{
                              bgcolor: "#EEEAFE",
                              color: "#7865F8",
                              width: 34,
                              height: 34,
                              fontSize: 13
                            }}
                          >
                            {order.customer.charAt(0)}
                          </Avatar>

                          <span>{order.customer}</span>
                        </div>
                      </TableCell>

                      <TableCell>{order.product}</TableCell>

                      <TableCell>{order.category}</TableCell>

                      <TableCell>
                        <strong>{formatMoney(order.amount)}</strong>
                      </TableCell>

                      <TableCell>{order.date}</TableCell>

                      <TableCell>
                        <Chip
                          className={`status-chip ${order.status.toLowerCase()}`}
                          label={order.status}
                          size="small"
                          sx={{
                            backgroundColor:
                              `${statusColors[order.status]}18`,
                            color: statusColors[order.status]
                          }}
                        />
                      </TableCell>

                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No orders found. Try changing your filters.
                    </TableCell>
                  </TableRow>
                )}

              </TableBody>

            </Table>

          </TableContainer>

        </section>

        {/* FOOTER */}
        <footer className="footer">
          <p>© 2026 OrderFlow Analytics Dashboard</p>
          <p>Designed with React, Material UI & Recharts</p>
        </footer>

      </main>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

    </div>
  );
}

export default App;
