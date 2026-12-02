// Original editorial explanations. Rates and examples are illustrative, not current local quotes.
export type GuideDetail = {
  description: string;
  sections: [heading: string, paragraph: string][];
  faqs: [question: string, answer: string][];
  tools: string[];
};
export const guideDetails: Record<string, GuideDetail> = {
  "reading-an-electricity-bill": {
    "description": "Learn how to read an electricity bill, calculate the effective cost per kWh, distinguish fixed and variable charges, and check a tiered or time-of-use tariff.",
    "sections": [
      [
        "What each line of your electricity bill means",
        "Start by identifying the unit of measurement: electricity consumption is normally billed in kilowatt-hours (kWh), sometimes called units. Your meter may show cumulative consumption, not the amount used this month. The difference between readings is the period's usage if the meter multiplier is one. An estimated reading can be corrected later, so check whether the bill identifies it as estimated. The supply or service charge often applies every day regardless of consumption. A fuel adjustment, network charge or tax may be calculated differently from the advertised energy rate."
      ],
      [
        "Calculate the effective electricity rate",
        "Suppose you consumed 350 kWh and your current-period bill is 75, including 12 of fixed fees. The all-in price is 75 ÷ 350 = 0.2143 per kWh. Removing those stated fees gives 0.18 per kWh. These answer different questions: the first helps compare complete bills; the second can approximate variable costs only if all remaining charges vary with consumption. To estimate savings from switching off equipment, use the actual marginal tariff instead of spreading unavoidable fees across each unit. Exclude old balances and late payments when comparing current periods."
      ],
      [
        "Compare bills fairly",
        "Normalize consumption by billing days before comparing months. For example, 360 kWh over 30 days is 12 kWh per day, while 390 kWh over 35 days is about 11.14. A higher total bill can therefore occur even when daily consumption falls. Compare similar weather and occupancy, review any rate changes and use the three-tier calculator if your tariff has multiple thresholds."
      ]
    ],
    "faqs": [
      [
        "Is one electricity unit equal to one kWh?",
        "Usually, yes, on a residential electricity bill. Confirm the meter multiplier and the unit printed on the bill."
      ],
      [
        "Why is the total higher than energy multiplied by the advertised rate?",
        "Fixed fees, taxes, tiered pricing, demand charges and adjustments can add costs. Reconcile each component separately."
      ]
    ],
    "tools": [
      "electricity-bill-calculator",
      "average-electricity-rate-calculator",
      "three-tier-electricity-bill-calculator"
    ]
  },
  "estimating-solar-production": {
    "description": "Estimate daily, monthly and annual solar panel output in kWh using peak sun hours, array size, realistic system losses and local weather.",
    "sections": [
      [
        "From solar panel watts to electricity generated",
        "A panel's watt rating describes its power under laboratory test conditions. Energy production depends on how long useful sunlight reaches the modules and how the system converts it to electricity. Multiply the array capacity in kWp by the array-plane peak sun hours and a performance factor. For a 4 kWp system, 4.5 hours and a factor of 0.8, the result is 14.4 kWh per average day. If those are representative annual-average inputs, annual production is about 5,256 kWh. This is an estimate rather than a guarantee."
      ],
      [
        "Why monthly solar output changes",
        "Weather, sun angle and day length differ across the year. Roof orientation and shading can alter both the timing and amount of generation. Hot modules may produce less power than their rated output under otherwise similar irradiance. The inverter can also limit peak AC output. Rather than applying one annual value to every month, use a monthly resource series and multiply the daily estimate by each month's number of days. Check whether the resource already includes losses before entering a separate performance factor."
      ],
      [
        "Use monitoring to improve the forecast",
        "After installation, divide actual annual generation by installed kWp to obtain specific yield. Compare the same reporting period with your expected yield and examine interruptions or missing monitoring data before assuming equipment has failed. Forecasts based on historical weather cannot determine the exact generation tomorrow."
      ]
    ],
    "faqs": [
      [
        "How many kWh does a 400 W solar panel generate per day?",
        "At five peak sun hours and an 80% performance factor, the illustrative estimate is 1.6 kWh daily. Change both inputs for your site."
      ],
      [
        "Does peak sun hours equal daylight hours?",
        "No. It is an equivalent irradiance quantity, not the number of hours between sunrise and sunset."
      ]
    ],
    "tools": [
      "solar-panel-output-calculator",
      "solar-capacity-factor-calculator",
      "solar-system-loss-calculator"
    ]
  },
  "battery-backup-time": {
    "description": "Calculate battery or UPS runtime from voltage, amp-hours, usable capacity, inverter efficiency and the actual load in watts.",
    "sections": [
      [
        "Convert the battery label into available energy",
        "A battery marked 24 V and 100 Ah has a nominal energy of 2,400 Wh. The usable portion depends on the manufacturer's discharge limits and the system's condition. At an illustrative 75% usable discharge and 90% conversion efficiency, approximately 1,620 Wh reaches an AC load. A 200 W constant load would therefore run about 8.1 hours in this simplified model. If the manufacturer already provides a usable Wh rating, do not apply the usable fraction twice."
      ],
      [
        "Choose a realistic appliance load",
        "List the equipment you expect to power at the same time and use average electrical input, not just the largest number on each label. A refrigerator cycles, while network equipment may draw power continuously. Some equipment needs more power during startup. Runtime is about energy, whereas the inverter's continuous and surge ratings determine whether the load can be supported. A calculation of hours alone cannot confirm compatibility or installation safety."
      ],
      [
        "Account for real battery behavior",
        "Conversion efficiency is not necessarily constant. Battery voltage changes with state of charge and discharge rate, and inverter idle draw can dominate very small loads. Aging, cold conditions and protection cutoffs reduce available energy. Compare the estimate with the manufacturer's runtime curves for the specific configuration. For medical or other critical loads, arrange professionally assessed backup rather than relying on a browser estimate."
      ]
    ],
    "faqs": [
      [
        "Will doubling amp-hours double runtime?",
        "Approximately, at the same voltage, efficiency and constant load, but actual performance and discharge-rate effects may differ."
      ],
      [
        "Why does a UPS turn off before the estimated time?",
        "Protection cutoffs, aging, temperature, conversion losses and unexpected load can reduce usable energy."
      ]
    ],
    "tools": [
      "battery-runtime-calculator",
      "battery-capacity-calculator",
      "portable-power-station-runtime-calculator"
    ]
  },
  "pricing-an-ev-charge": {
    "description": "Estimate EV charging cost at home or at a public station using usable battery capacity, state of charge, charging losses and fees.",
    "sections": [
      [
        "Calculate how much electricity you buy",
        "Start with usable battery capacity and the difference between starting and target state of charge. A 75 kWh battery charged from 30% to 70% gains 30 kWh. At a wall-to-battery efficiency of 90%, the meter records about 33.33 kWh. A tariff of 0.25 per kWh gives an energy cost near 8.33. Use a consistent boundary: if an electricity meter already reports purchased energy, do not divide by charging efficiency again."
      ],
      [
        "Home charging compared with public charging",
        "Home electricity prices can vary by time of day or by consumption block. Public chargers may bill by energy, time, session or a combination. Use the displayed tariff and add any applicable fee. A subscription can change the per-kWh rate but introduces a recurring cost. Estimate the number of sessions and energy at each location over a typical year instead of assuming every charge has the same price."
      ],
      [
        "Estimate charging duration separately",
        "A 7 kW charger does not necessarily supply 7 kW continuously to the battery. Vehicle limits, charging losses and the charging curve influence average power. Dividing metered energy by average meter-side power gives an approximate session length. Fast charging may slow as the battery fills, so the station's maximum kW rating is not a reliable session average."
      ]
    ],
    "faqs": [
      [
        "Does charging from 20% to 80% cost 60% of a full battery?",
        "The energy added is about 60% of usable capacity. Purchased electricity also includes losses and any station fees."
      ],
      [
        "Are home or public chargers always cheaper?",
        "No. Compare your local home tariff and the specific station's current pricing and fees."
      ]
    ],
    "tools": [
      "ev-charging-cost-calculator",
      "ev-home-vs-public-charging-cost-calculator",
      "ev-road-trip-charging-cost-estimator"
    ]
  },
  "heat-pump-running-costs": {
    "description": "Compare heat pump, electric resistance and gas boiler running costs using useful heat demand, seasonal COP, boiler efficiency and local energy prices.",
    "sections": [
      [
        "Understand COP and delivered heating energy",
        "Coefficient of performance is the ratio of heat delivered to electrical energy consumed. A seasonal COP of 3 means the system delivers three units of heat per unit of electricity over the stated period. For a home needing 12,000 kWh of useful heat, a COP of 3 means 4,000 kWh of electrical input. A boiler at 90% efficiency would need about 13,333 kWh of fuel input to deliver the same heat. Keep fuel and electricity prices on compatible energy units."
      ],
      [
        "Find the break-even electricity price",
        "If gas costs 0.08 per kWh and the boiler operates at 90% efficiency, the energy cost per delivered kWh is about 0.0889. A heat pump at seasonal COP 3 has the same energy-only cost at an electricity rate near 0.2667 per kWh. At lower electricity rates it is cheaper in this example, assuming the stated performance holds. Fixed gas fees matter only if the comparison removes or changes them; maintenance and installation cost belong in a separate ownership analysis."
      ],
      [
        "Why measured seasonal performance matters",
        "Heat pump output and efficiency change with outdoor temperature, flow temperature, defrosting, controls and backup resistance heat. A published test-point COP is not necessarily an annual value. Use seasonal performance appropriate to the equipment and climate. Compare similar indoor comfort, heated floor area and reporting periods. The same approach works for heat pump water heaters when useful hot water energy and water-heating performance are used."
      ]
    ],
    "faqs": [
      [
        "Can COP be greater than one?",
        "Yes. A heat pump moves heat rather than generating all delivered heat directly from electrical resistance."
      ],
      [
        "Does a cheaper running cost guarantee a short payback?",
        "No. Incremental installation cost, maintenance, performance and future energy prices influence payback."
      ]
    ],
    "tools": [
      "heat-pump-running-cost-calculator",
      "heat-pump-water-heater-savings-calculator",
      "home-energy-savings-calculator"
    ]
  },
  "demand-charges": {
    "description": "Understand commercial electricity demand charges, peak kW versus kWh, load scheduling and the limits of simple demand savings estimates.",
    "sections": [
      [
        "How demand differs from electricity consumption",
        "A business meter may record both accumulated kWh and average kW over a defined demand interval. A 60 kW load sustained for 15 minutes uses 15 kWh, but can contribute 60 kW to a 15-minute demand measurement. Tariffs differ: a bill might use the highest qualifying interval, a seasonal window, contracted capacity or a historical peak. Read the actual rate schedule before estimating the effect of changing operations."
      ],
      [
        "Work through a commercial bill example",
        "Suppose a business uses 5,000 kWh at 0.15 per kWh, has billed demand of 25 kW at 10 per kW and pays a 30 fixed fee. The modeled pretax bill is 750 + 250 + 30 = 1,030. If an eligible operational change reduces billed demand to 20 kW without changing energy, the simple estimate saves 50 for that billing period. It will not save this amount if a ratchet or minimum charge still sets the billed demand at 25 kW."
      ],
      [
        "Measure before changing schedules",
        "Use interval meter data to identify coincident equipment operation and repeated peaks. Evaluate whether shifting equipment is possible without affecting service, production or safety. A brief instantaneous spike may not determine a longer averaging interval. Solar generation and batteries can change demand only when their output aligns with the relevant tariff interval. Compare multiple billing periods rather than multiplying one unusual month's savings by twelve."
      ]
    ],
    "faqs": [
      [
        "Can kWh stay the same while demand charges decrease?",
        "Yes, if the same energy is spread over time and the tariff's billed peak genuinely falls."
      ],
      [
        "Is the highest instantaneous kW always billed?",
        "No. Utilities may use interval averages, contractual minimums or historical ratchets."
      ]
    ],
    "tools": [
      "commercial-electricity-bill-estimator",
      "building-energy-use-intensity-calculator",
      "commercial-solar-payback-calculator"
    ]
  },
  "sizing-a-household-array": {
    "description": "Calculate how many solar panels a household needs using daily electricity consumption, local peak sun hours, panel wattage and system performance.",
    "sections": [
      [
        "Size from energy rather than house size",
        "Two houses with the same floor area can use very different electricity because of heating, cooling, water heating, vehicles and occupancy. Start with a full year of bills, excluding any estimated or duplicated periods where possible. Divide total kWh by the number of days. Then divide average daily consumption by peak sun hours multiplied by performance factor to estimate array kWp. At 18 kWh per day, 4.5 peak sun hours and 80% performance, the estimate is 5 kWp."
      ],
      [
        "Convert system capacity into panel count",
        "A 5 kWp target with 420 W modules requires 5,000 ÷ 420 = 11.90 panels, so round up to 12 modules for 5.04 kWp. Roof shape, required setbacks, structural conditions and local interconnection limits can restrict the feasible layout. An energy-matching calculation does not mean each hour's demand will be met by solar. Evaluate production timing and self-consumption if the objective is reducing purchased electricity."
      ],
      [
        "Plan for future loads and seasonality",
        "If you expect an EV or heat pump, estimate its additional annual electricity separately. Compare current and future cases rather than arbitrarily oversizing. An off-grid system needs a different analysis that includes low-resource periods, reserve days and suitable storage. Use the household planner to identify major loads and seek a qualified site assessment before purchasing equipment."
      ]
    ],
    "faqs": [
      [
        "Is 5 kW enough for every house?",
        "No. The appropriate capacity depends on demand, sunlight, available roof area and the objective."
      ],
      [
        "Does adding more panels always increase savings proportionally?",
        "No. Export rates, inverter limits and mismatched load timing can reduce the value of extra generation."
      ]
    ],
    "tools": [
      "solar-panel-calculator",
      "solar-roof-space-calculator",
      "solar-panel-output-calculator"
    ]
  },
  "peak-sun-hours": {
    "description": "Understand peak sun hours, solar irradiation, array-plane resource data and how to turn local sunlight estimates into solar generation.",
    "sections": [
      [
        "Read the units in a solar resource table",
        "Irradiance is power per area, usually W/m², while irradiation is energy per area over a period, often kWh/m²/day. A daily irradiation of 5 kWh/m² is equivalent to five hours at 1 kW/m² even though the actual sunlight intensity changes throughout the day. This equivalent quantity is useful for first-pass solar energy estimates. A resource table measured on a horizontal surface may not represent a tilted roof."
      ],
      [
        "Use monthly and annual values correctly",
        "A site with a monthly average of 3 peak sun hours in winter and 6 in summer has very different energy production potential in those months. For a 5 kWp array and 80% performance factor, those inputs yield 12 and 24 kWh per day respectively. Multiply by the number of days in each month for monthly energy, then sum those monthly estimates for the year. A single winter value should not be interpreted as an annual average."
      ],
      [
        "Identify what a resource estimate already includes",
        "Some tools give raw plane-of-array irradiation, while others report predicted electricity output per installed kWp. A predicted yield may already incorporate temperature and system losses. Multiplying by a second generic loss factor would understate production. Record the source, period, roof orientation and assumptions so a comparison between proposals uses consistent inputs. For system design use site-specific data and shading assessment."
      ]
    ],
    "faqs": [
      [
        "Can I estimate peak sun hours from daylight duration?",
        "Not accurately. Daylight duration does not describe the intensity or orientation of incoming solar energy."
      ],
      [
        "Should I use the lowest month for solar sizing?",
        "It depends on the objective. A grid-connected annual estimate and an off-grid reliability analysis need different resource assumptions."
      ]
    ],
    "tools": [
      "solar-panel-output-calculator",
      "solar-panel-tilt-angle-calculator",
      "solar-capacity-factor-calculator"
    ]
  },
  "module-efficiency": {
    "description": "Learn what solar panel efficiency means, compare module area and rated watts, and understand why efficiency differs from actual yearly production.",
    "sections": [
      [
        "How module efficiency is calculated",
        "At standard test irradiance of 1,000 W/m², module efficiency equals rated output divided by the incident power across the specified module area. A 450 W panel with an area of 2.1 m² has about 21.4% rated efficiency. Use the manufacturer's stated dimensions and rating conditions rather than cell efficiency, which excludes some module-level area and losses. Higher module efficiency can allow greater installed capacity in a limited roof area."
      ],
      [
        "Separate nameplate power from annual energy",
        "A 400 W high-efficiency panel and a 400 W lower-efficiency panel have the same nameplate power; the high-efficiency one usually achieves that rating with less area. If the roof fits the same total rated capacity, annual production depends on factors such as temperature behavior, shading, orientation, equipment availability and losses. A higher percentage alone does not establish a higher annual kWh output for identical installed kWp."
      ],
      [
        "Compare roof layouts and quotes",
        "Estimate usable roof area after accounting for access and layout constraints, then compare possible module counts. Divide each proposal's total installed cost by realistic expected production or use lifetime cost per kWh to compare financial assumptions. Do not choose modules solely by efficiency: warranty terms, compatible electrical characteristics, installation quality and site conditions also matter. Roof suitability and electrical compatibility require professional assessment."
      ]
    ],
    "faqs": [
      [
        "Is a 22% panel always better than a 20% panel?",
        "Not necessarily. It may be advantageous where area is limited; compare total system cost and expected output."
      ],
      [
        "Does 20% efficiency mean losing 80% of rated watts?",
        "No. Rated watts already reflect conversion efficiency under the test conditions."
      ]
    ],
    "tools": [
      "solar-panel-efficiency-calculator",
      "solar-roof-space-calculator",
      "solar-lcoe-calculator"
    ]
  },
  "watts-and-kilowatt-hours": {
    "description": "Understand watts, kilowatts, watt-hours and kilowatt-hours, with practical electricity consumption and cost examples.",
    "sections": [
      [
        "Power and energy are different measurements",
        "Watts and kilowatts describe the rate at which energy is used or produced. Watt-hours and kilowatt-hours measure how much energy accumulates over time. One kilowatt is 1,000 watts, and one kilowatt-hour is 1,000 watt-hours. To calculate kWh from a device rating, divide watts by 1,000 and multiply by operating hours. For variable loads, use average measured power over the period or a meter reading rather than maximum input."
      ],
      [
        "Calculate cost for typical devices",
        "A 1,500 W heater operating for two hours uses 3 kWh. At a variable rate of 0.18 per kWh, its energy cost is 0.54. A 10 W device operating all day uses 0.24 kWh per day and 87.6 kWh over a 365-day year. A small continuous load can therefore matter more annually than a large device used infrequently. Multiply by the marginal energy rate to estimate an avoidable charge; fixed fees do not automatically disappear."
      ],
      [
        "Avoid confusing battery capacity with appliance power",
        "A 500 Wh power station describes nominal stored energy. A 100 W load suggests five hours before losses, but actual runtime depends on usable capacity, inverter efficiency and internal overhead. A 500 W rating on the same station instead describes power capability. Check both ratings independently. The same distinction applies to solar array kWp and generated kWh, and to EV battery kWh versus charging power in kW."
      ]
    ],
    "faqs": [
      [
        "How many kWh is 1,000 watts for one hour?",
        "Exactly 1 kWh if the power stays constant."
      ],
      [
        "Can I convert watts directly to kWh?",
        "You need operating time. Watts measure power and kWh measures energy."
      ]
    ],
    "tools": [
      "watts-and-kilowatts-converter",
      "watt-hours-to-kilowatt-hours-converter",
      "appliance-running-cost-calculator"
    ]
  },
  "air-conditioner-consumption": {
    "description": "Estimate air conditioner power consumption per hour, day and month using electrical input, duty cycle, operating hours and electricity tariff.",
    "sections": [
      [
        "Use electrical input instead of cooling capacity",
        "Cooling capacity expresses the heat an air conditioner removes, not the electricity it consumes. A unit advertised with a cooling rating in BTU/h or kW may draw a different amount of electrical power depending on its efficiency. Look for rated electrical input, a measured energy reading, or seasonal performance data. For a conventional cycling unit, estimate the fraction of connected time when the compressor draws active power."
      ],
      [
        "Calculate a representative monthly cost",
        "Suppose an AC draws 1,200 W when active and operates at that level for 60% of ten connected hours each day. The simplified daily energy is 1.2 × 10 × 0.6 = 7.2 kWh. Over 30 days it uses 216 kWh, costing 43.2 at 0.20 per kWh. If your measured average input already includes cycling, enter a 100% duty factor to avoid counting the reduction twice. Standby and fan-only consumption can add energy."
      ],
      [
        "Compare equipment and weather conditions",
        "Variable-speed units may run at reduced power for longer periods rather than cycling fully on and off. Humidity, thermostat settings, solar heat through windows, insulation and outdoor temperature affect the load. Compare metered energy on similar days and do not assume one peak summer day represents an entire year. An energy-use estimate cannot determine appropriate cooling capacity; obtain a proper heat-load assessment if selecting equipment."
      ]
    ],
    "faqs": [
      [
        "Does an inverter AC always use less electricity?",
        "Actual use depends on the equipment, load, temperature, settings and operating profile; compare measured or comparable rated consumption."
      ],
      [
        "How much does an AC cost to run for eight hours?",
        "Multiply measured average kW by eight and by your variable electricity price per kWh."
      ]
    ],
    "tools": [
      "appliance-running-cost-calculator",
      "cooling-energy-cost-calculator",
      "average-electricity-rate-calculator"
    ]
  },
  "usable-discharge": {
    "description": "Understand battery depth of discharge, state of charge, usable kWh, efficiency and why battery capacity is not all available for backup.",
    "sections": [
      [
        "Read state of charge and depth of discharge",
        "State of charge describes the remaining share of capacity relative to a defined reference; depth of discharge describes the share removed. In a simple consistent reference, discharging from 100% state of charge to 30% represents 70% depth of discharge. A nominal 12 kWh battery with a permitted 70% discharge provides 8.4 kWh before additional delivery losses. Manufacturers may specify usable capacity separately from nominal capacity."
      ],
      [
        "Estimate energy delivered after conversion",
        "If 8.4 kWh is available at the battery boundary and the inverter has 90% efficiency at the intended load, the simplified delivered energy is 7.56 kWh. A 600 W load would run approximately 12.6 hours. Round-trip efficiency measures energy recovered relative to charging input and is not automatically the same as discharge efficiency. Match the efficiency to the boundary of the calculation and avoid applying both to the same loss."
      ],
      [
        "Consider cycle life and operating conditions",
        "Battery cycle ratings are conditional on temperature, discharge depth, charge rate and the manufacturer's end-of-life definition. Two shallow cycles can be expressed as one equivalent full cycle for an energy-throughput estimate, but that does not imply identical degradation. Compare warranties and specified usable capacities. Never change a battery management system's limits to reach an estimated runtime; electrical and thermal safety take precedence."
      ]
    ],
    "faqs": [
      [
        "Is 80% depth of discharge universally safe?",
        "No. Use the limits for the exact battery and warranty conditions."
      ],
      [
        "Does battery capacity stay constant throughout its life?",
        "No. Aging, temperature and operating conditions influence usable capacity and available power."
      ]
    ],
    "tools": [
      "battery-depth-of-discharge-calculator",
      "battery-runtime-calculator",
      "battery-storage-cost-per-delivered-kwh-calculator"
    ]
  },
  "ev-or-petrol": {
    "description": "Compare EV and petrol or diesel energy costs per distance and per year using local fuel prices, electricity tariffs and charging efficiency.",
    "sections": [
      [
        "Use comparable efficiency figures",
        "For a fair comparison, use the same distance and realistic consumption for each vehicle. If the EV consumes 18 kWh per 100 km at the battery and charging is 90% efficient, purchased electricity is 20 kWh per 100 km. At 0.20 per kWh, this costs 4 per 100 km. A petrol vehicle consuming 7 L per 100 km at 1.50 per liter costs 10.50 per 100 km. At 15,000 km per year the illustrative energy difference is 975."
      ],
      [
        "Find the break-even electricity price",
        "For the above petrol vehicle, divide its 10.50 cost per 100 km by the EV's 20 metered kWh per 100 km. The break-even rate is 0.525 per kWh before fees. A mix of public fast charging and home charging can change the weighted rate materially. If a vehicle efficiency rating already measures wall energy, use that directly rather than adjusting for charging losses again."
      ],
      [
        "Expand the comparison to ownership",
        "Energy cost is one part of total cost of ownership. Purchase price, financing, depreciation, insurance, maintenance, road charges and charging equipment can change the overall result. Use the same ownership duration and mileage in both cases. Avoid applying today's fuel prices as a guaranteed future trend; test low, baseline and high price assumptions instead."
      ]
    ],
    "faqs": [
      [
        "Are EVs always cheaper to drive?",
        "Not always. The answer depends on actual vehicle consumption, charging prices, losses and fuel prices."
      ],
      [
        "Should I compare miles or kilometers?",
        "Either works if both vehicles and fuel/energy units use the same distance basis."
      ]
    ],
    "tools": [
      "ev-vs-petrol-cost-calculator",
      "ev-total-cost-of-ownership-calculator",
      "ev-home-vs-public-charging-cost-calculator"
    ]
  },
  "solar-payback": {
    "description": "Calculate solar payback and lifetime cost with realistic installed prices, self-consumption, export credit, degradation and maintenance.",
    "sections": [
      [
        "Estimate annual financial benefit",
        "Start with annual solar generation and divide it into electricity used on site and exported. For 6,000 kWh generation with 60% self-consumption, 3,600 kWh offsets retail purchases while 2,400 kWh receives the export credit. At a retail rate of 0.25 and an export credit of 0.07, the gross benefit is 900 + 168 = 1,068. If annual maintenance is 100, the illustrative annual net benefit is 968."
      ],
      [
        "Calculate simple payback and compare scenarios",
        "An upfront net investment of 9,000 divided by annual net benefit of 968 produces a simple payback of about 9.3 years. This assumes constant annual savings and does not account for the timing of cash flows. A lower self-use share or lower export rate extends payback. Compare with a high and low generation case, then include expected degradation, financing and major replacements where relevant. Only subtract incentives that are actually applicable to the project."
      ],
      [
        "Understand lifetime cost versus bill savings",
        "Levelized cost of energy discounts costs and generated energy across the system life. It estimates a cost per generated kWh rather than the monetary value of that kWh. A project can have low LCOE but modest savings if most production is exported at a low rate. The investment simulator helps evaluate annual cash flows and discounting; the LCOE calculator is useful for comparing generation cost assumptions. Neither guarantees an investment outcome."
      ]
    ],
    "faqs": [
      [
        "What if annual savings are zero or negative?",
        "A positive simple payback does not exist under those assumptions; revisit the inputs."
      ],
      [
        "Should I use solar payback or LCOE?",
        "Use payback for initial capital recovery and LCOE for lifetime generation cost. Evaluate both with consistent assumptions."
      ]
    ],
    "tools": [
      "solar-payback-calculator",
      "solar-investment-simulator",
      "solar-lcoe-calculator"
    ]
  },
  "time-of-use": {
    "description": "Learn how time-of-use electricity tariffs work and calculate peak, off-peak and load-shifting costs using actual metered energy.",
    "sections": [
      [
        "Understand the utility's price schedule",
        "Time-of-use tariffs assign different energy rates to different periods. Peak, shoulder and off-peak labels vary by provider, season, day type and location. Read the exact tariff and use interval consumption or meter registers that correspond to each period. Some tariffs combine time bands with tiered prices or demand fees. A simple two-band estimate is appropriate only when it matches the relevant pricing structure."
      ],
      [
        "Calculate a load-shifting example",
        "Imagine 200 kWh at a peak rate of 0.30 and 300 kWh at an off-peak rate of 0.12. The energy charge is 60 + 36 = 96. Moving 50 kWh from peak to off-peak without changing total electricity reduces the energy charge by 50 × (0.30 − 0.12) = 9. The example excludes any fixed charge, taxes or change in equipment efficiency. Compare this result with the actual tariff rather than assuming every night has the same price."
      ],
      [
        "Consider batteries, charging and household schedules",
        "EV charging or appliance schedules may be flexible enough to shift energy use. Battery arbitrage also incurs charging and conversion losses, degradation and equipment cost. At 85% round-trip efficiency, delivering 1 kWh requires about 1.176 kWh to charge. Multiply purchased energy by the low price before comparing with avoided peak purchases. Follow appliance manufacturer guidance and electrical safety requirements when changing schedules."
      ]
    ],
    "faqs": [
      [
        "Is off-peak always cheaper than a flat-rate plan?",
        "No. The total cost depends on the entire rate schedule, usage distribution and fixed fees."
      ],
      [
        "Does moving electricity use reduce kWh?",
        "Not by itself. It can reduce energy charges if the destination period is cheaper."
      ]
    ],
    "tools": [
      "time-of-use-electricity-cost-calculator",
      "electricity-cost-comparison-calculator",
      "ev-home-vs-public-charging-cost-calculator"
    ]
  },
  "reducing-household-use": {
    "description": "Reduce household electricity consumption by measuring major loads, comparing standby and active use, and estimating realistic annual savings.",
    "sections": [
      [
        "Identify the devices with the largest annual energy use",
        "List heating and cooling equipment, hot water, refrigeration, lighting, electronics and any EV charging. Estimate annual energy from measured average power and hours, or use energy-label kWh values where representative. A 2 kW device used for 15 minutes per day consumes 182.5 kWh per year. A 40 W continuous device consumes 350.4 kWh over the same year. Prioritize large annual uses rather than power ratings alone."
      ],
      [
        "Calculate the value of a specific change",
        "Suppose a lighting replacement saves 40 W for five hours on 300 days per year. Annual savings are 0.04 × 5 × 300 = 60 kWh. At 0.25 per kWh, that is 15 per year. A 30 cost has a two-year simple payback if lighting output and performance remain comparable. Compare alternatives based on the actual marginal tariff and any additional cost, not a claimed percentage saving without a clear baseline."
      ],
      [
        "Track results without sacrificing safety or comfort",
        "Measure a baseline before making changes and compare similar weather, occupancy and operating schedules afterward. Avoid disabling necessary ventilation, safety equipment or temperature protections. For major heating or electrical changes, seek qualified assessment. Keep fixed charges separate from energy savings; a smaller kWh figure may not reduce all components of the bill. The household planner can help record assumptions and compare scenarios."
      ]
    ],
    "faqs": [
      [
        "What should I calculate first?",
        "Start with devices that run frequently or use substantial energy; verify estimates with bills or safe metering."
      ],
      [
        "Does switching off standby equipment save the full rated wattage?",
        "Only if that is its actual standby draw. Use a measured or documented standby value."
      ]
    ],
    "tools": [
      "home-energy-planner",
      "standby-power-cost-calculator",
      "appliance-running-cost-calculator"
    ]
  },
  "led-upgrade": {
    "description": "Calculate LED lighting electricity savings and payback by comparing watts, lumens, operating hours, electricity rates and replacement costs.",
    "sections": [
      [
        "Match the useful light delivered",
        "Compare lamps that provide similar lumens, beam angle and suitable color quality for the task. Wattage is electrical input, not brightness. A 60 W incandescent lamp replaced by a 9 W LED reduces input by 51 W while the light is on. For a commercial fixture, include any ballast or driver losses in the measured system input. Check fixture compatibility, dimmer requirements and installation instructions before replacing equipment."
      ],
      [
        "Work through a lighting retrofit",
        "Replacing ten 60 W lamps with ten 9 W lamps saves 510 W at full operation. At six hours per day over 300 days, annual energy savings are 0.51 × 6 × 300 = 918 kWh. At 0.20 per kWh this saves 183.60 per year. An incremental installed cost of 150 yields about 0.82 years of simple energy-only payback. If the lights operate fewer hours, savings and payback change proportionally."
      ],
      [
        "Evaluate maintenance and occupancy",
        "Longer service life may reduce replacement labor and downtime, but actual life depends on temperature, drivers, switching and product quality. Occupancy controls or daylight dimming can further reduce lighting energy; model the combined change without counting the same saved operating hours twice. For a business, a reduction in peak load changes demand charges only when it reduces the utility-defined billed demand. Use conservative operating assumptions and verify after installation."
      ]
    ],
    "faqs": [
      [
        "Should I compare lumens or watts?",
        "Use lumens and lighting suitability to match service; use watts to calculate consumption."
      ],
      [
        "Do LEDs save the same amount in every room?",
        "No. Operating hours, previous lamp wattage and the local energy price determine the savings."
      ]
    ],
    "tools": [
      "led-energy-savings-calculator",
      "appliance-running-cost-calculator",
      "home-energy-savings-calculator"
    ]
  },
  "export-credits": {
    "description": "Understand solar export credits, net metering, self-consumption and how different retail and export prices affect solar savings.",
    "sections": [
      [
        "Identify what is imported, generated and exported",
        "A solar installation can supply household loads directly, charge a battery or export energy. The utility bill usually reports imported and exported electricity, while the inverter reports generation. These measurements can have different time intervals. In a simple system without storage, self-used generation is generated energy minus exports for the same period. Battery charging, discharge and conversion losses complicate the energy balance."
      ],
      [
        "Estimate export revenue and avoided purchases separately",
        "Suppose annual generation is 8,000 kWh, self-use is 55%, the retail rate is 0.28 and the export credit is 0.06. The 4,400 self-used kWh avoids 1,232 in purchases, and 3,600 exported kWh earns 216. Gross modeled annual benefit is 1,448 before fixed costs and maintenance. Increasing self-use can improve financial value when retail prices exceed export credits, but additional batteries or scheduling changes have costs and practical constraints."
      ],
      [
        "Read the actual net-metering settlement",
        "Some schemes credit imports and exports within a period, some pay a separate rate, and others apply caps, expiry rules or time-varying compensation. Do not assume an export credit equals the retail price. Check the local provider's tariff, metering arrangement and effective date. The calculator models the input rates and energy shares, not eligibility or all regulatory rules. Compare proposals using the same settlement assumptions."
      ]
    ],
    "faqs": [
      [
        "Is net metering the same as selling solar electricity?",
        "Not necessarily. Netting, banking and separately priced export arrangements have different financial rules."
      ],
      [
        "Does exporting more electricity always increase savings?",
        "Not compared with using the same electricity on site when the avoided retail rate is greater than the export credit."
      ]
    ],
    "tools": [
      "solar-savings-calculator",
      "solar-payback-calculator",
      "solar-investment-simulator"
    ]
  },
  "solar-storage-basics": {
    "description": "Learn how to size home solar battery storage from evening loads, backup duration, usable capacity, conversion efficiency and recharge requirements.",
    "sections": [
      [
        "Separate storage energy from output power",
        "A battery's kWh rating describes stored energy, while its kW rating describes the rate it can charge or discharge. List the critical or evening loads that you intend to supply and estimate their energy over the required period. For example, a constant 400 W load for 12 hours needs 4.8 kWh delivered. Add other loads according to when they operate. Check whether the system can support simultaneous continuous power and startup requirements separately."
      ],
      [
        "Estimate nominal battery capacity",
        "For 6 kWh of delivered energy at 80% usable discharge and 90% discharge conversion efficiency, nominal capacity is 6 ÷ (0.8 × 0.9) = 8.33 kWh. This is an energy estimate, not an equipment selection. If using a manufacturer-provided usable AC energy rating, applying additional derating may double-count the losses. Battery age and ambient conditions influence the margin available. A longer outage requires a larger energy budget or reduced load."
      ],
      [
        "Consider charging and lifetime economics",
        "Storage must be recharged from surplus solar or the grid. During low-resource periods, daily solar generation may not be sufficient to supply loads and replenish storage. Compare monthly generation with demand. For economics, estimate charging energy, lifetime delivered throughput, maintenance and replacement assumptions. A battery may provide resilience even when its energy-only financial payback is unattractive. Installation and backup circuit arrangements must comply with local requirements."
      ]
    ],
    "faqs": [
      [
        "Can a solar battery power an entire house?",
        "It depends on usable energy, continuous and surge capability, backup wiring and the actual loads."
      ],
      [
        "Does a battery charge fully every sunny day?",
        "Not necessarily. Charging depends on available surplus, power limits, weather, demand and existing state of charge."
      ]
    ],
    "tools": [
      "solar-battery-size-calculator",
      "home-battery-storage-calculator",
      "battery-storage-cost-per-delivered-kwh-calculator"
    ]
  },
  "household-energy-profile": {
    "description": "Build a household energy consumption profile from appliance power, duty cycle, quantities, seasonal usage and electricity meter readings.",
    "sections": [
      [
        "Create a useful inventory of electricity loads",
        "Group appliances by continuous, cycling, seasonal and per-cycle operation. Record quantities, measured electrical input, usage hours and operating days. A 100 W fan used eight hours per day on 120 days consumes 96 kWh annually. Two identical fans with the same schedule consume 192 kWh. For appliances with energy per cycle, multiply that figure by the number of cycles instead of guessing an average wattage."
      ],
      [
        "Calculate and reconcile annual demand",
        "A refrigerator might be represented by a measured 24-hour energy value, while lighting can be represented by actual hours. Add each annual consumption estimate and compare the total with a year's electricity bills. If the estimate is lower than the meter, look for missing devices, standby loads, heating or EV charging. If higher, check for overstated operating hours, duplicate devices or incorrect units. The electricity meter is a useful reconciliation point."
      ],
      [
        "Use the profile for planning",
        "An annual total is helpful for solar sizing and cost comparisons, but hourly timing matters for storage, time-of-use pricing and peak demand. Separate daytime and nighttime energy if considering batteries. Compare a baseline profile with a proposed upgrade, keeping occupancy and service levels consistent. Record which inputs are measured and which are assumptions, then update the model as better data becomes available."
      ]
    ],
    "faqs": [
      [
        "Should appliance labels be used as daily average power?",
        "Not always. Some show maximum or rated input; cycling and variable-speed equipment need representative measured energy."
      ],
      [
        "Can annual usage tell me the required backup power?",
        "No. Backup power depends on simultaneous and startup loads, and backup energy depends on duration."
      ]
    ],
    "tools": [
      "home-energy-planner",
      "appliance-running-cost-calculator",
      "solar-panel-calculator"
    ]
  },
  "compare-electricity-plans": {
    "description": "Compare electricity tariffs using total billing costs, fixed fees, marginal energy rates, tier thresholds and realistic household usage.",
    "sections": [
      [
        "Start with identical consumption and periods",
        "Collect the price schedule, service charge, contract fees and applicable tariff conditions for each plan. Use the same billing days and kWh for both. A fixed daily charge must be multiplied by the number of days before comparing it with a monthly fee. Separate current charges from previous account balances. Check whether advertised prices include tax, network charges or temporary discounts, and use consistent treatment in the comparison."
      ],
      [
        "Calculate the break-even usage",
        "Plan A has a 12 fixed fee and a 0.15 energy rate, while plan B charges 5 plus 0.18 per kWh. At 200 kWh, A costs 42 and B costs 41. At 500 kWh, A costs 87 and B costs 95. Equating 12 + 0.15k with 5 + 0.18k gives k = 233.33 kWh. Below that point B is cheaper and above it A is cheaper, under the stated flat-rate assumptions."
      ],
      [
        "Check complex tariffs and contract conditions",
        "For tiered plans, price every usage block separately; do not simply multiply all consumption by the highest marginal rate. For time-of-use plans, use measured usage in each time period. A lower energy rate can be offset by exit fees, contract minimums or fixed charges. Evaluate several real billing periods and the relevant contract horizon. A plan that is cheaper for one month is not necessarily the best annual choice."
      ]
    ],
    "faqs": [
      [
        "Is the cheapest price per kWh always the cheapest plan?",
        "No. Fixed fees, tiers, time bands and contract conditions can outweigh the headline rate."
      ],
      [
        "How do I compare plans with different billing periods?",
        "Normalize the fixed fees and usage to a common period or calculate both using the same dates."
      ]
    ],
    "tools": [
      "electricity-cost-comparison-calculator",
      "three-tier-electricity-bill-calculator",
      "time-of-use-electricity-cost-calculator"
    ]
  }
};
