
import { Card, CardContent, Box, Typography } from "@mui/material";

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  growth
}) {
  return (
    <Card className="stat-card" elevation={0}>
      <CardContent>
        <Box className="stat-top">
          <Box>
            <Typography className="stat-title">
              {title}
            </Typography>

            <Typography className="stat-value">
              {value}
            </Typography>
          </Box>

          <Box
            className="stat-icon"
            sx={{
              backgroundColor: `${color}20`,
              color: color
            }}
          >
            <Icon />
          </Box>
        </Box>

        <Box className="stat-bottom">
          <Typography className="growth">
            {growth}
          </Typography>

          <Typography className="stat-subtitle">
            {subtitle}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
