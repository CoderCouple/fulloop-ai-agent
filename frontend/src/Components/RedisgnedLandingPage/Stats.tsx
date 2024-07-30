const stats = [
  { id: 1, name: "Shortlisted Candidates Get Hired", value: "50%" },
  { id: 2, name: "Interviews Conducted", value: "2000+" },
  { id: 3, name: "Hiring Cost Savings", value: "50%" },
  { id: 4, name: "Reduced Human Involvement", value: "70%" },
];

const Stats = () => {
  return (
    <div className="bg-gray-50 py-12 sm:py-10 flex w-full">
      <div className="mx-auto max-w-full flex px-4 lg:px-6 w-[85%]">
        <div className="justify-center flex w-full">
          <div
            className={`grid max-md:grid-cols-1 md:grid-cols-4 lg:grid-cols-${stats.length} gap-0 flex w-full`}
          >
            {stats.map((stat, index) => {
              let borderClasses =
                "border-main-color-900 rounded-[40px] p-4 px-12 bg-white flex flex-col items-center justify-center ";

              // Desktop border logic
              if (index === 0) {
                borderClasses += `md:border-t md:border-l md:border-r ${borderClasses}`;
              } else if (index % 2 === 0) {
                borderClasses += "md:border-r md:border-t ";
              } else {
                borderClasses += "md:border-r md:border-b ";
              }

              // Mobile border logic
              if (index === 0) {
                borderClasses += "max-md:border-t max-md:border-r ";
              } else if (index % 2 === 0) {
                borderClasses += "max-md:border-r max-md:border-t ";
              } else {
                borderClasses += "max-md:border-t max-md:border-l ";
                if (index === stats.length - 1) {
                  borderClasses += "max-md:border-b ";
                }
              }

              return (
                <div key={stat.id} className={borderClasses}>
                  <div className="order-first text-2xl font-bold text-main-color-900 tracking-tight sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="text-xl leading-7 text-black-950 mt-2 text-center">
                    {stat.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
