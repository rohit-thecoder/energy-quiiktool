# Model assumptions and discovery research

Research reviewed 1 December 2026. Source references and model equations are visible on calculator pages. The inventory maps each original capability number to a canonical URL.

| Model family | Inputs to obtain locally | Scope and verification |
|---|---|---|
| Solar resource | Array-plane daily irradiation or peak sun hours, site losses, array size | The static model multiplies kWp, hours and performance factor. PVGIS and PVWatts provide detailed geographic modeling. Use their resource values with compatible units and losses. No location database is bundled. |
| Solar orientation | Signed latitude, measured roof direction and geometry | Equator-facing orientation and latitude tilt are screening heuristics. Shading, seasonal goals and climate can change an optimum. Area division gives an upper bound, not a roof layout. |
| Appliance energy | Average input watts, hours, duty cycle, days | Power multiplied by active time gives energy. The 100 W × 10 h example equals 1 kWh. Use energy per cycle for laundry or meter readings for variable loads. |
| Bills | Actual tariff, billing days, meter readings, fees and relevant taxes | Flat, two-tier and peak/off-peak tools implement the stated tariff structures. More complex utility tariffs need their own adjustments. |
| Battery | Nominal V and Ah, usable discharge, efficiency and load | Rated energy is V × Ah. Delivered energy is lower after discharge limits and conversion. Aging, rate effects, UPS cutoff and idle draw require equipment-specific data. |
| EV | Usable pack, SOC window, grid efficiency, local fees | The charge window gives energy at the pack. Divide by efficiency to estimate meter energy. Use sustained power to approximate elapsed time. |
| Heating | Delivered thermal energy, seasonal COP or boiler efficiency | Match delivered heat before comparing fuels. Temperature rise uses approximate liquid water density of 1 kg/L and specific heat of 4.186 kJ/kg/K. |
| Investment | Net capital cost, self-use, export rate, operating costs and discount rate | Simple models use annual averages. The simulator limits self-use to annual household demand, degrades generation annually and discounts end-of-year net cash flow. No hourly matching, taxes, equipment replacement or guaranteed returns. |
| Wind and emissions | Local capacity factor, factor geography, reporting year and system boundary | A year uses 8,760 hours. The emissions fields contain illustrative factors. Record the appropriate source with your exported estimate. A grid average and a marginal displacement factor answer different questions. |
| Electrical conversions | Input quantities in labeled units | Voltage drop uses measured full-loop resistance for a DC example. These models do not size conductors, select protection or validate an installation. |

## Comparable tools and query intent

[Calculator.net](https://www.calculator.net/electricity-calculator.html) supports appliance-based estimates. [RapidTables](https://www.rapidtables.com/calc/electric/energy-cost-calculator.html) accepts multiple energy units. These support a single appliance-cost page with editable operating patterns and a separate multi-device planner. Example search intents include “gaming PC electricity cost per month” and “refrigerator duty cycle electricity cost.”

[European Commission PVGIS](https://re.jrc.ec.europa.eu/pvg_tools/en/) distinguishes hourly, monthly, grid and off-grid analyses. [PVWatts](https://pvwatts.nlr.gov/) models system losses, orientation and weather. The manual estimator targets “5 kW solar output with 5 peak sun hours.” Users can bring local data without transmitting their address. [Sandia PVPMC](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/plane-of-array-poa-irradiance/) explains the relevant irradiation plane.

[EnergySage](https://www.energysage.com/solar/calculator/) uses the property address and local offers. [SolarReviews](https://www.solarreviews.com/solar-estimator) presents local climate, utility and installer pricing. The investment simulator instead takes the user's quote and editable export assumptions. Example intent is “solar payback with low export rate.” [AFDC](https://afdc.energy.gov/calc/) uses vehicle efficiency and driving patterns for cost comparisons. Distinct intents include “EV charging cost from 20 to 80 percent” and “EV vs diesel annual fuel cost.”

The query examples are editorial intent hypotheses. Search volume, keyword difficulty, CPC, traffic, competitor conversion rates, ad density and user satisfaction have not been measured. Imported tariff and weather data would require separate coverage, vintage and licensing review.
