import React from "react";
import { Doughnut } from "react-chartjs-2";
// import { colors } from "colors";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

interface HalfDoughnutChartProps {
  value: number;
  max: number;
  circumference: number;
}
// const mainColor = colors["main-color"][800];
const HalfDoughnutChart: React.FC<HalfDoughnutChartProps> = ({
  value = 0,
  max = 0,
  circumference,
}) => {
  const data = {
    datasets: [
      {
        data: [value, max - value],
        backgroundColor: ["#473BCE", "#eee"],
        hoverBackgroundColor: ["#473BCE", "#eee"],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    circumference: circumference,
    rotation: 270,
    cutout: "90%",
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: false,
      },
    },
  };

  return (
    <div style={{ width: 200, height: 100, marginTop: "-50px" }}>
      <span>
        <Doughnut data={data} options={options} />
      </span>
      <span>
        <div
          style={{
            textAlign: "center",
            marginTop: "-100px",
            marginLeft: "0",
            marginRight: "0",
          }}
        >
          <span>
            <strong style={{ fontSize: "40px" }}>{value}</strong>
            <span style={{ fontSize: "25px" }}>/{max}</span>
          </span>
        </div>
      </span>
    </div>
  );
};

export default HalfDoughnutChart;
