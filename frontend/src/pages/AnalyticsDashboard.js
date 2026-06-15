import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend,
} from "chart.js";
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
import Layout from "../components/Layout";
import API from "../utils/api";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend
);

const CHART_OPTS = { responsive: true, plugins: { legend: { position: "bottom" } } };

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = () =>
      API.get("/admin/analytics").then(({ data }) => setData(data));
    fetch();
    const interval = setInterval(fetch, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <Layout title="Analytics Dashboard">
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#4f46e5" }} />
        </div>
      </Layout>
    );
  }

  const placedVsNotPlaced = {
    labels: ["Placed", "Not Placed"],
    datasets: [{
      label: "Students",
      data: [data.placed, data.not_placed],
      backgroundColor: ["#10b981", "#ef4444"],
      borderRadius: 6,
    }],
  };

  const monthLabels = data.monthly_trends.map(
    (m) => `${m.year}-${String(m.month).padStart(2, "0")}`
  );
  const monthlyTrend = {
    labels: monthLabels,
    datasets: [
      {
        label: "Total Predictions",
        data: data.monthly_trends.map((m) => m.total),
        borderColor: "#4f46e5",
        backgroundColor: "rgba(79,70,229,0.1)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Placed",
        data: data.monthly_trends.map((m) => m.placed),
        borderColor: "#10b981",
        backgroundColor: "rgba(16,185,129,0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const deptLabels = Object.keys(data.dept_distribution);
  const deptData = {
    labels: deptLabels.length ? deptLabels : ["No Data"],
    datasets: [{
      data: deptLabels.length ? Object.values(data.dept_distribution) : [1],
      backgroundColor: ["#4f46e5","#06b6d4","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899"],
    }],
  };

  const placementRateGauge = {
    labels: ["Placed", "Remaining"],
    datasets: [{
      data: [data.placement_rate, 100 - data.placement_rate],
      backgroundColor: ["#10b981", "#e2e8f0"],
      borderWidth: 0,
    }],
  };

  return (
    <Layout title="Analytics Dashboard">
      <div className="row g-3 mb-4">
        {[
          { label: "Total Students", value: data.total_students, icon: "fa-users", color: "#4f46e5", bg: "#ede9fe" },
          { label: "Placed", value: data.placed, icon: "fa-circle-check", color: "#059669", bg: "#d1fae5" },
          { label: "Not Placed", value: data.not_placed, icon: "fa-circle-xmark", color: "#ef4444", bg: "#fee2e2" },
          { label: "Placement Rate", value: `${data.placement_rate}%`, icon: "fa-percent", color: "#d97706", bg: "#fef3c7" },
          { label: "Avg CGPA", value: data.avg_cgpa, icon: "fa-star", color: "#0891b2", bg: "#cffafe" },
          { label: "Total Predictions", value: data.total_predictions, icon: "fa-chart-line", color: "#7c3aed", bg: "#f3e8ff" },
        ].map((s) => (
          <div key={s.label} className="col-6 col-md-4 col-lg-2">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`fa-solid ${s.icon}`} />
              </div>
              <div className="stat-value" style={{ fontSize: "1.5rem" }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="card-panel">
            <h5>Placed vs Not Placed</h5>
            <Bar data={placedVsNotPlaced} options={CHART_OPTS} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="card-panel">
            <h5>Placement Rate</h5>
            <div style={{ maxWidth: 260, margin: "0 auto" }}>
              <Doughnut
                data={placementRateGauge}
                options={{
                  ...CHART_OPTS,
                  cutout: "70%",
                  plugins: {
                    ...CHART_OPTS.plugins,
                    tooltip: { enabled: false },
                  },
                }}
              />
            </div>
            <p className="text-center fw-bold mt-2" style={{ fontSize: "1.5rem", color: "#10b981" }}>
              {data.placement_rate}%
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-8">
          <div className="card-panel">
            <h5>Monthly Prediction Trends</h5>
            {data.monthly_trends.length > 0 ? (
              <Line data={monthlyTrend} options={CHART_OPTS} />
            ) : (
              <p className="text-muted text-center py-4">No monthly data yet.</p>
            )}
          </div>
        </div>
        <div className="col-md-4">
          <div className="card-panel">
            <h5>Department Distribution</h5>
            <Pie data={deptData} options={CHART_OPTS} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
