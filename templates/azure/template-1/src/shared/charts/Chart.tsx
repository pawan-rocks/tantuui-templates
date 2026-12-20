"use client";

import Highcharts from "highcharts/esm/highcharts";
import "highcharts/esm/modules/accessibility";
import HighchartsReact from "highcharts-react-official";

Highcharts.setOptions({
  credits: { enabled: false },
  title: { text: undefined },
  chart: { backgroundColor: "transparent", style: { fontFamily: "inherit" } },
});

export function Chart({ options }: { options: Highcharts.Options }) {
  return <HighchartsReact highcharts={Highcharts} options={options} />;
}
