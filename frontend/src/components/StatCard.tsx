interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  tone?: "normal" | "success" | "warning" | "danger";
}

export default function StatCard({
  title,
  value,
  description,
  tone = "normal",
}: StatCardProps) {
  return (
    <div className={`dashboard-stat stat-${tone}`}>
      <span className="dashboard-stat-title">
        {title}
      </span>

      <strong className="dashboard-stat-value">
        {value}
      </strong>

      {description && (
        <span className="dashboard-stat-description">
          {description}
        </span>
      )}
    </div>
  );
}
