// Five questions per case. Prompt | key | three distractors | reasoning.
const dmatCases = [
`Oblique coordinates
A robot moves along u = (2, 1) and v = (−1, 2). A command (a, b) moves it by au + bv. Commands can be negative. A calibration error adds one extra u for every two v commanded, including fractional amounts. Use ideal motion unless stated.
Which command reaches (7, 6) from the origin?| (4, 1)|(3, 2)|(4, −1)|(1, 4)|Twice x plus y equals 5a. Twice y minus x equals 5b. These give 20 and 5.
What is the squared distance from (7, 6) to the line spanned by u?|5|1|20|25|u and v are perpendicular. Only the one v component survives projection onto the normal, with squared length 5.
Which ideal command reflects (7, 6) across the line spanned by u?| (4, −1)|(−4, 1)|(1, 4)|(−1, −4)|Reflection retains the u coefficient and negates the v coefficient.
With the error active, which command actually reaches (2, 11)?|(1, 4)|(3, 4)|(5, 4)|(4, 1)|Ideal coordinates are (3, 4). Four v add two unwanted u, so reduce a to 1.
Under the error, what area does the command rectangle 0 ≤ a ≤ 3, 0 ≤ b ≤ 2 cover?|30|15|36|45|Adding a multiple of u to v preserves the determinant 2×2 + 1 = 5. Multiply by command area 6.

Dependent screening
A batch contains four sound and two faulty components. Draw two without replacement. An alarm sounds with probability 1/6, 1/2 or 1 for zero, one or two faulty parts respectively. Conditional on the faulty count, repeated alarms are independent.
What is the chance of an alarm?|2/5|1/3|7/15|1/2|The 15 pairs split 6, 8, 1. Their alarm weights are 1, 4, 1, totalling 6.
Given an alarm, what is the chance of exactly one faulty part?|2/3|8/15|4/5|1/2|Of six units of alarm weight, four belong to mixed pairs.
Given silence, what is the expected faulty count in the pair?|4/9|1/3|5/9|2/5|Silence leaves weights 5, 4, 0. The expected count is 4/9.
If the same pair is tested again after an alarm, how likely is another alarm?|19/36|2/5|1/2|7/12|Use posterior weights 1, 4, 1. Divide 1/6 + 2 + 1 by 6.
An alarm sounds. A third part is then drawn from the four left. What is the chance it is faulty?|1/4|1/3|1/6|3/8|The alarm gives mean faulty count (4 + 2)/6 = 1 in the pair. On average one remains among four.

Two registers
Start (x, y) = (3, 5). Each tick simultaneously replaces them with (x + 2y, 2x + y), reducing both modulo 17 to residues 0–16. A checksum is the sum of the two stored residues, without further reduction.
What is the checksum after two ticks?|4|21|18|19|Tick one gives (13, 11). Tick two gives (35, 37) reduced to (1, 3), so the sum is 4.
Which expression stays constant modulo 17 at every tick?|(x − y)²|x + y|xy|x² + y²|The difference changes sign. Its square stays fixed even after reduction.
Which pair can never occur from this start?|(7, 10)|(13, 11)|(1, 3)|(3, 5)|The difference must be ±2 modulo 17. The other pairs occur at ticks 1, 2 and 0.
What is the checksum modulo 17 after 8 ticks?|9|8|16|1|The sum triples. Since 3⁴ ≡ 13 and 13² ≡ −1, the result is −8 ≡ 9.
Which state immediately precedes (3, 5)?|(8, 6)|(6, 8)|(10, 12)|(12, 10)|The prior sum is 8/3 ≡ 14 and difference is 2. Solve to obtain 8 and 6.

A layered tank
An open tank has 2 m of oil of density 800 kg/m³ above 3 m of water of density 1,000 kg/m³. Atmospheric pressure is 100 kPa and g = 10 m/s². A uniform vertical block of density 920 kg/m³ rests across the interface, fully below the surface. Neglect mixing and surface tension.
At what depth below the free surface is absolute pressure 130 kPa?|3.4 m|3.0 m|3.75 m|4.6 m|Oil adds 16 kPa. Another 14 kPa needs 1.4 m of water.
What fraction of the block volume is in water?|60%|40%|92%|80%|Mean displaced density is 800 + 200f = 920, so f = 0.6.
A vertical rectangular hatch spans the full water layer and is 2 m wide. Air at atmospheric pressure is outside. Net force?|186 kN|276 kN|90 kN|786 kN|Gauge pressure varies linearly from 16 to 46 kPa. Multiply mean 31 by area 6.
The oil is replaced by liquid of density 900 with the same depth. What fraction of the block is now in water?|20%|80%|40%|10%|Solve 900 + 100f = 920. A denser top layer supports more of the block.
With original fluids, how much water depth would give the same bottom pressure if all oil were removed and the tank held only water?|4.6 m|5.0 m|3.8 m|6.2 m|Convert the oil to 0.8 × 2 = 1.6 m of water, then add 3 m.

Reversing carriage
A carriage starts at coordinate 10 m. Velocity is linear between successive observations. Treat the carriage as a point.~Time (s),0,4,6,10,12~Velocity (m/s),−6,2,2,−2,6
When does it first reach its minimum coordinate on this interval?|3 s|4 s|8 s|10.5 s|The first zero is at 3 s, with position 1. The second minimum at 10.5 s is at 5.5.
What distance does it travel through t = 10 s?|18 m|14 m|16 m|22 m|Absolute areas are 9 + 1 on the first ramp, 4 at constant speed and 2 + 2 during reversal.
How far is it from the starting point at t = 12 s?|0 m|4 m|8 m|12 m|Signed areas are −8, +4, 0 and +4. They cancel.
During what fraction of the 12 seconds is speed strictly above 2 m/s?|1/4|1/3|5/12|1/2|The first ramp spends 2 s below −2 and the last spends 1 s above 2. Equality does not count.
A second carriage maintains +1 m/s. On how many separate time intervals is the first moving faster in the positive direction than the second?|2|1|3|4|Velocity exceeds 1 from 3.5 to 7 s and again after 10.75 s. The plateau does not split the first interval.

Heat exchange
Two insulated bodies A and B have heat capacities 2 and 3 kJ/K. They start at 100°C and 20°C. In each minute, heat in kJ equal to 0.6 times the starting temperature difference in K passes from hotter to colder. No other transfer occurs unless specified.
What is the equilibrium temperature?|52°C|60°C|48°C|68°C|Conserved weighted total is 2×100 + 3×20 = 260. Divide by 5.
What is B’s temperature after two minutes?|44°C|40°C|48°C|56°C|First 48 kJ raises B by 16 and cools A by 24. The next 24 kJ raises B by 8.
When does the difference first become strictly less than 5 K?|After 5 minutes|After 4 minutes|After 6 minutes|After 3 minutes|Each minute multiplies the gap by 1 − 0.6(1/2 + 1/3) = 1/2. Four halvings reach exactly 5.
After minute two, add 30 kJ to B once. How much heat then passes from A to B in minute three?|6 kJ|12 kJ|18 kJ|3 kJ|The 20 K gap falls to 10 K as B gains 30/3 K. Multiply by 0.6.
Replace 0.6 by k. Which k yields alternating hotter bodies and a strictly shrinking gap?|1.8|1.2|2.4|0.9|The gap multiplier 1 − 5k/6 must lie strictly between −1 and 0. This requires 1.2 < k < 2.4.

Bulk discount
Annual demand is 2,400 units. Each order costs €48. Average stock is half an order and annual holding cost is €4 per average unit. All units cost €10 each unless order size Q is at least 400, when all cost €9.90. Only Q = 200, 240, 300, 400 or 600 is allowed.
Ignoring purchase cost, which Q minimises annual ordering plus storage cost?|240|200|300|400|The variable sum is 115200/Q + 2Q. The terms balance at Q² = 57600.
What is total annual cost at Q = 400?|€24,848|€25,088|€24,608|€25,648|Purchase 23,760 plus six orders costing 288 plus holding 800.
How much does the best discounted policy save versus the best undiscounted one?|€112|€128|€240|€48|Q = 600 costs 25,152, so use 400. Compare 24,848 with 24,000 + 960.
At what all-unit discount per unit would Q = 400 tie Q = 240?|€0.0533…|€0.10|€0.0467…|€0.32|The extra operating cost is 1,088 − 960 = 128. Spread it over 2,400 units.
If the holding rate doubles and the original discount applies, which Q wins?|200|240|300|400|Costs at 200, 240, 300 and 400 become 25,376, 25,440, 25,584 and 25,648. Beyond 400 costs rise.

Two bottlenecks
A plant chooses nonnegative whole units X and Y. Hours available are 40 on cutting and 50 on assembly. Contribution excludes fixed daily overhead of €60.~Per unit,Cutting,Assembly,Contribution~X,2,1,€8~Y,1,2,€10
Which plan maximises profit?|10 X and 20 Y|20 X and 0 Y|0 X and 25 Y|12 X and 16 Y|At the intersection 2X + Y = 40 and X + 2Y = 50, contribution is 280. Axis endpoints give 160 and 250.
What is maximum daily profit after overhead?|€220|€280|€190|€250|Subtract the fixed 60 from 10×8 + 20×10.
Three extra cutting hours are offered as a bundle. Maximum fee before profit falls below the original optimum?|€6|€12|€18|€24|New intersection is (12,19). Exchange one Y for two X to gain 16 − 10.
What is the gain before fees from three extra assembly hours alone?|€12|€6|€18|€30|New intersection is (9,22). Two more Y less one X add 20 − 8.
With original hours, below what X contribution does producing only Y become strictly better than every mix with X?|€5|€4|€6|€8|Each pair of X displaces at least one Y by assembly capacity. At €5 the feasible swap ties, below it all X mixes lose.

Subscription cohorts
Each quarter, 80% of active accounts remain. Of those lost that quarter, half return exactly one quarter later and the rest never return. Add 100 new accounts at every quarter end. Start with 500 active and nobody due back. Use expected counts and keep fractions.
How many are active at the end of quarter two?|550|500|540|600|Quarter one ends at 500 with 50 due back. Quarter two has 400 retained, 50 returns and 100 new.
How many accounts are due to return at the end of quarter four?|55|59|50|60.5|Quarter three loses 20% of the 550 active at the end of quarter two. Half return in quarter four.
What is the active count at the end of quarter three?|590|595|600|640|Take 80% of 550, add 50 from quarter two losses and 100 new.
What steady active count would sustain itself under these flows?|1,000|500|750|1,500|In steady state S = 0.8S + 0.1S + 100.
If new signups stop after quarter two, how many are active at the end of quarter four?|447|440|392|455|Quarter three ends at 440 + 50 = 490. Quarter four retains 392 and recovers 55.

Training and selection
A firm offers optional training. A pass means meeting the same skill benchmark. Experience is recorded before enrolment. No one is randomly assigned.~Group,Trained passes / total,Untrained passes / total~Junior,36 / 60,10 / 20~Senior,18 / 20,56 / 70
What is the pooled trained pass rate minus the pooled untrained rate, approximately?|−5.8 percentage points|+10 points|−10 points|+5.8 points|Compare 54/80 = 67.5% with 66/90 ≈ 73.3%.
If both groups are standardised to 40% junior and 60% senior, what is the trained pass rate?|78%|75%|72%|84%|Weight 60% by 0.4 and 90% by 0.6.
At what junior share in the trained group would its pooled rate equal the observed untrained rate, assuming fixed stratum rates?|5/9|4/9|2/3|3/4|Solve 0.9 − 0.3j = 66/90 to obtain j = 5/9.
Which inference survives both the reversal and nonrandom enrolment?|The within-level differences agree in sign, but motivation may still confound them.|Adjustment proves a ten-point causal effect.|Pooling gives the causal effect because it uses everyone.|Experience cannot affect the pooled comparison.|Both contrasts are +10 points. Optional enrolment can still select differently motivated staff within each level.
A new trial randomises invitations within levels. Some invited workers decline. What contrast preserves that randomisation?|Compare by invitation within levels and average with prespecified weights.|Compare attendees with decliners within levels.|Exclude all decliners and compare with controls.|Regroup by hours actually attended.|Invitation is the randomised intervention. Conditioning on attendance reintroduces selection.

Missing outcomes
A trial randomly assigns 120 participants per arm. Of 90 observed in treatment, 63 recover. Of 110 observed in control, 66 recover. Recovery is binary. No assumptions are available about missing outcomes.
What is the observed-case risk difference, treatment minus control?|+10 points|−2.5 points|+7.5 points|+15 points|63/90 − 66/110 = 0.70 − 0.60.
What is the smallest possible full-sample difference?|−13/120|−3/120|−33/120|−10/120|Assign zero recoveries among missing treatment cases and all ten among missing controls. Then 63 − 76 = −13.
What is the largest possible full-sample difference?|27/120|37/120|30/120|17/120|At best all 30 missing treated participants recover and no missing controls do. Compare 93 with 66.
If precisely six missing controls recovered, how many missing treated recoveries are needed for a strictly positive difference?|10|9|7|13|Treatment needs more than 72 recoveries, so 63 + x ≥ 73.
Which extra premise would justify using observed rates to estimate each arm’s recovery rate despite unequal follow-up?|Within each arm, observation is independent of recovery.|Assignment was initially random.|Both arms used the same recovery definition.|The pooled follow-up rate exceeds 80%.|Within-arm independence makes respondents representative for recovery. Random assignment alone cannot ensure follow-up is representative.

Policy timing
North adopts a policy after year 1. South never does. Rates are events per 1,000. An analyst uses the change in North minus the change in South to estimate the policy effect. A separate North-only campaign starts at the same time.~Year,0,1,2~North,42,38,26~South,35,31,27
What is the year 1 to 2 estimate?|−8|−12|−1|+8|North changes by −12 and South by −4. Their difference is −8.
Under parallel untreated changes and no campaign effect, what is North’s predicted year 2 rate without policy?|34|30|27|38|Apply the −4 change in South to North’s 38.
Which diagnostic uses only pre-policy data?|Compare the two changes from year 0 to 1.|Compare year 2 levels.|Check whether North fell more after adoption.|Subtract both post-policy levels from North’s baseline.|Both earlier changes are −4. This supports a common trend but cannot establish the missing counterfactual.
If the campaign independently lowers North by 3 and effects add, what is the adjusted policy estimate?|−5|−11|−9|−3|The combined −8 contains −3 from the campaign. Subtract that contribution.
Instead suppose the campaign has no effect and spillover lowers South by 2. With parallel underlying changes, what is the direct effect in North?|−10|−6|−8|−14|South’s underlying change is −2. North’s −12 minus −2 gives −10.`,
`Folding map
For 0 ≤ x ≤ 1 define F(x) = 2x for x ≤ 1/2 and F(x) = 2 − 2x otherwise. Fⁿ means n successive applications. Inputs are real unless specified.
What is F⁴(7/16)?|1|0|1/2|1/4|Follow 7/16 → 7/8 → 1/4 → 1/2 → 1.
How many inputs satisfy F³(x) = 3/4?|8|4|6|16|Each interior target y has two distinct interior parents y/2 and 1 − y/2. Double three times.
What is the smallest positive x with F²(x) = x?|2/5|1/3|1/4|2/3|Up to 1/4 the rule is 4x, giving only zero. The next branch gives 2 − 4x = x.
What fraction of the unit interval satisfies F²(x) ≥ 3/4?|1/4|1/8|1/2|3/8|Each of four equal linear branches spans the whole output range. Its top quarter qualifies.
How many distinct x satisfy F⁴(x) = 0?|9|8|16|5|After one inverse step the set is {0, 1}. Each step bisects all gaps, yielding 3, 5 and 9 points.

Biased source
A source is picked once. Source A has prior probability 2/3 and produces red with probability 1/4. Source B produces red with probability 3/4. Draws are independent given the source.
After red then blue, what is the probability of B?|1/3|1/2|2/3|1/4|Both sources assign likelihood 3/16 to this ordered pair. The prior is unchanged.
After two reds, what is the probability of B?|9/11|3/5|9/10|3/4|Prior odds B to A are 1:2. Multiply by 3 twice.
After two reds, how likely is a third red?|29/44|9/11|7/12|27/44|Mix the two red rates using weights 2/11 and 9/11. The numerator is 2 + 27 over 44.
After five draws, what minimum number of reds makes B more than 90% probable?|4|3|5|2|Posterior odds are 3^(2r−5)/2. Four reds give 27/2, exceeding 9. Three give only 3/2.
Before any draws, what is the probability that three draws all match in colour?|7/16|9/16|3/8|1/4|Under either source the sum of cubes is (1 + 27)/64.

Dependency network
A schedule uses tasks A–F once each in six distinct slots. A precedes C and D. B precedes D. C and D both precede E. F immediately follows C. There are no other constraints.
Which task must occupy slot six?|E|F|D|Either E or F|A and B feed into E. Since F immediately follows C, even the earliest E after C must follow F.
How many schedules are possible?|5|4|6|8|Contract CF to one block. Starting AB allows two orders of the block and D, AC forces FBD, and BA allows two orders.
What fraction of equally likely valid schedules put D before C?|2/5|1/2|3/5|1/5|Both A and B must precede D. Only ABDCFE and BADCFE work out of five.
If B is third, what follows immediately?|No valid schedule exists|D|C|F|Before B only A, C and F can appear. AC would force F into the third slot.
If F is fourth, how many schedules remain?|2|1|3|4|C must be third. A and B take the first two slots in either order, then D and E finish.

Compound piston
A hydraulic press has input area 5 cm² and output area 100 cm². The output is 2 m higher in oil of density 800 kg/m³. Use g = 10 m/s². Pistons are exposed to the same atmosphere. A constant 40 N load from friction opposes upward output motion. Ignore other losses.
What input force just lifts an external 800 N load?|50 N|42 N|48 N|52 N|Output needs 840/0.01 = 84 kPa gauge. Add 16 kPa for height and multiply by 0.0005 m².
With input force 60 N, what maximum external load can rise at steady speed?|1,000 N|1,040 N|1,160 N|1,200 N|Input supplies 120 kPa. Output sees 104 kPa, or 1,040 N before friction.
For a 30 cm input stroke, how far does the output advance?|1.5 cm|6 cm|0.75 cm|3 cm|Equal volumes require distance to scale inversely with area. Divide 30 by 20.
At 60 N input and maximum load, what fraction of input work reaches the external load over a very short stroke?|5/6|13/15|4/5|19/20|Divide 1,000 by ideal force 20 × 60. The stroke ratio accounts for the mechanical advantage.
If the output were 1 m below the input, how much less input force would the same load require?|12 N|24 N|8 N|16 N|The height changes by 3 m, saving 24 kPa on 0.0005 m².

A lossy circuit
A 12 V ideal source feeds a 2 Ω series resistor followed by two parallel branches of 6 Ω and 3 Ω. A meter draws no current. Power is voltage times current. For parallel resistors, conductances (1/R) add.
How much power does the 3 Ω branch consume?|12 W|18 W|24 W|8 W|Parallel resistance is 2 Ω, so the branches share 6 V. Use 6²/3.
The 6 Ω branch opens. By what factor does power in the 3 Ω branch change?|1.44|1.20|0.64|2.25|Voltage rises from 6 to 12×3/5 = 7.2. Square the voltage ratio.
With both branches intact, add a third parallel resistor to make source current 4 A. Its resistance?|2 Ω|1 Ω|3 Ω|4 Ω|Total must be 3 Ω, leaving 1 Ω in parallel. Existing conductance is 1/2, so add another 1/2.
With the original circuit, what fraction of source power heats the 6 Ω branch?|1/6|1/3|1/4|1/2|The branch draws 1 A at 6 V, while the source supplies 3 A at 12 V.
Replace the 3 Ω branch by a variable load. Which value maximises power in that load?|1.5 Ω|2 Ω|3 Ω|8 Ω|For load R its voltage is 36R/(6 + 4R). Maximising R/(6 + 4R)² requires 4R = 6 by balancing the two terms.

Isotope mixture
At t = 0 a detector reads 170 counts/min including a constant background of 10. Two independent components have half-lives of 2 h and 4 h. The detector response is additive. After 4 h the total reading is 70.
What was the initial fast component?|80|60|100|120|Let fast be f. Then f/4 + (160 − f)/2 = 60, giving f = 80.
What total is expected at 8 h?|35|25|30|40|Fast contributes 5, slow 20 and background 10.
At 8 h, what fraction of non-background counts are slow?|4/5|4/7|2/3|3/4|Of 25 signal counts, 20 are slow.
When is the slow component eight times the fast component?|12 h|8 h|16 h|6 h|The slow-to-fast ratio doubles every four hours from an initial ratio of one.
An analyst fits one exponential to background-subtracted readings at 0 and 4 h. How far below the true signal is the 8 h prediction?|2.5 counts/min|5 counts/min|12.5 counts/min|0 counts/min|The fitted ratio is 60/160. Applying it to 60 gives 22.5 versus 25.

Exchange exposure
An exporter will receive $120,000 in three months. Domestic cost is €100,000. It can lock any fraction of the receipts at €0.90 per dollar today for delivery then. The remaining dollars convert at either €0.75 (probability 0.4) or €1.00. No fees.
What is the unhedged expected euro profit?|€8,000|€5,000|€10,000|€12,000|Expected rate is 0.4×0.75 + 0.6×1 = 0.90. Subtract cost from €108,000.
What fraction must be locked at minimum to avoid any loss?|5/9|1/2|2/3|4/9|In the weak state profit in thousands is −10 + 18f. Set it to zero.
At a two-thirds hedge, what is the difference between the two possible profits?|€10,000|€20,000|€6,000|€12,000|Only $40,000 remains exposed to a rate spread of €0.25.
If weak-state probability rises to 0.6, by how much does full hedging improve expected profit over no hedge?|€6,000|€4,000|€12,000|€2,000|Expected spot falls to 0.85. Locking gains €0.05 on each of $120,000.
At original probabilities, a hedge now costs €0.01 per dollar locked. Minimum hedge fraction to guarantee break-even?|25/42|5/9|3/5|2/3|Net locked rate is 0.89. To cover €10,000 downside, solve 16,800f = 10,000.

Capacity reservations
A venue has 100 seats. Early tickets sell for €40 and late tickets for €100. Early demand is unlimited. Late demand is 20, 40 or 70 with probabilities 0.3, 0.4 and 0.3. Unsold seats have no value. Reservations for late sales cannot be released early.
What is the expected revenue from holding 40 seats for late buyers?|€5,800|€6,400|€5,200|€6,500|Early revenue is 2,400. Expected late sales are 0.3×20 + 0.7×40 = 34.
How much extra expected revenue comes from reserving seat 40 instead of selling it early?|€30|€70|€60|€10|Seat 40 sells with probability 0.7. Deduct €40 forgone from €70.
Which reserve maximises expected revenue?|40|20|70|41|Beyond 40 each additional seat has expected late value €30, below €40. Through 40 it is at least €70.
Above what late price would reserving 70 become strictly better than reserving 40?|€133.33…|€120|€100|€160|Each of those 30 seats sells with probability 0.3. Require 0.3p > 40.
What is the expected value of knowing late demand before early sales, at original prices?|€780|€700|€480|€540|Expected late demand is 6 + 16 + 21 = 43. Sell 43 late seats and 57 early on average. Revenue 4,300 + 2,280 = 6,580 beats 5,800 by 780.

Process yield
Each batch starts with 1,000 units costing €3 each. Stage one passes 80%. The other 20% can be reworked once for €2 per attempted unit with 60% success. All stage-one successes then cost €1 each to inspect. Inspection passes 90%. Final units sell for €8. Failed units have zero value.
With full rework, expected final output?|828|920|864|812|Stage one supplies 800 + 120 = 920. Inspection retains 90%.
With full rework, expected profit per batch?|€2,304|€2,704|€2,184|€3,224|Revenue is 828×8 = 6,624. Deduct 3,000, 400 and 920.
What is incremental expected profit per rework attempt?|€1.72|€2.32|€1.32|€0.72|Conditional value after rework success is 0.9×8 − 1 = 6.2. Multiply by 0.6 and subtract 2.
What minimum rework success probability breaks even on an attempt?|10/31|5/18|2/7|1/3|The condition is p×6.2 = 2, hence p = 10/31.
If rework is capped at 125 attempts, expected total inspection cost?|€875|€925|€787.50|€855|Expect 75 extra stage-one successes. Add the original 800 before applying the €1 inspection fee.

Threshold scholarship
Students scoring 70 or higher automatically receive a scholarship. The table gives next-year retention rates. The same cutoff also grants tutoring. Assume students cannot precisely manipulate their score and underlying retention without either benefit varies smoothly.~Score,68,69,70,71~Retention %,72,74,82,84
Assuming a linear two-point trend per score unit on both sides, what discontinuity remains at 70?|6 points|8 points|10 points|4 points|Extrapolate 74 at 69 to 76 at 70. Actual retention is 82.
What does that local discontinuity most directly estimate?|Joint effect of scholarship and tutoring near 70|Scholarship alone for all students|Tutoring alone at 70|Average effect above 70|Both benefits change at the threshold, so the design cannot separate them or automatically generalise.
Which finding most directly challenges the assumption against precise manipulation?|A sharp pile-up at 70 with a corresponding shortfall at 69 after discretionary rescoring|Retention rises between 68 and 69.|Students above 70 receive both benefits.|The overall score distribution is asymmetric.|Selective movement across the cutoff can destroy comparability of nearby students.
A prior cohort without benefits showed a stable four-point excess jump beyond trend. Under an unchanged background jump, what is the adjusted effect?|2 points|4 points|6 points|−2 points|Remove the pre-existing four from the current excess six.
What extra variation could identify the scholarship effect among tutored students near 70?|Randomly assign scholarships among otherwise equally tutored students near 70.|Collect ten times as many observations under the same rule.|Add higher scoring recipients to the analysis.|Compare tutored recipients with students getting neither benefit.|Holding tutoring fixed while randomising the scholarship isolates the additional intervention.

Two readers
Two blinded readers classify the same 200 images. Neither is a gold standard. Chance agreement is the sum of the products of their corresponding marginal proportions. Adjusted agreement equals (observed − chance)/(1 − chance).~Reader 1,Reader 2 positive,Reader 2 negative~Positive,50,30~Negative,10,110
Among images positive by at least one reader, what fraction are positive by both?|5/9|5/8|5/6|1/4|The union has 50 + 30 + 10 = 90 images. Divide 50 by 90.
What is chance agreement?|54%|50%|56%|46%|Positive marginals are 0.4 and 0.3. Sum 0.12 and 0.6×0.7.
What is adjusted agreement?|13/23|4/5|3/5|7/13|Observed agreement is 160/200. Use (80 − 54)/(100 − 54).
If marginal totals stay fixed, what is maximum possible observed agreement?|90%|100%|80%|85%|Reader 1 has 20 more positives. At least 20 mismatches remain even if all 60 of reader 2’s positives overlap.
Which claim is identifiable from the table alone?|Reader 1 calls positives 10 percentage points more often.|Reader 1 has higher sensitivity.|Reader 2 makes fewer errors.|Each reader is at least 80% accurate.|Positive rates are 40% and 30%. Without truth labels neither accuracy nor sensitivity is determined.

Two-period crossover
Participants are randomly allocated to AB or BA, with equal sequence sizes. Scores have an additive treatment effect and a common period-two shift. Initially assume no residual effects. Higher scores are better.~Order,Period 1,Period 2~AB,72,65~BA,60,77
What is the estimated A minus B effect combining both orders?|12|7|17|5|Average the within-order A minus B differences 7 and 17.
What is the estimated common period-two shift?|5|10|−5|12|Average the chronological changes −7 and +17.
Suppose A leaves a residual benefit of 4 points only when B follows it. What corrected combined A minus B contrast follows?|14|10|16|8|Remove 4 from the AB second score. Differences become 11 and 17, averaging 14.
With unknown carryover, which estimate avoids any exposure to prior treatment?|First-period A versus first-period B|AB within-person difference|Average of both period-two outcomes|Difference of chronological changes|First-period allocation is random and nobody has yet received the other treatment.
If 75% follow AB, what bias results from simply averaging individual A minus B differences under the original means, versus equal order weighting?|−2.5|+2.5|−5|+5|Weighted mean 0.75×7 + 0.25×17 = 9.5 versus 12.`,
`A transformation in two steps
First shear (x, y) to (x + 2y, y), then reflect across the line y = x. Call the result T(x, y). The inverse undoes these steps in reverse order.
Which input has image (−2, 7)?|(11, −2)|(−2, 11)|(3, 2)|(−11, 2)|Output is (y, x + 2y). Therefore y = −2 and x − 4 = 7.
What is T³(1, −1)?|(−3, −7)|(−1, −3)|(−5, −7)|(−7, −3)|Successive pairs are (−1, −1), (−1, −3) and (−3, −7).
Which identity holds for every vector w?|T²w = 2Tw + w|T²w = 2Tw − w|T²w = Tw + 2w|T²w = −w|Applying twice yields (x + 2y, 2x + 5y), the same as adding w to twice Tw.
What happens to a triangle after five applications?|Area preserved, orientation reversed|Area doubled, orientation reversed|Area preserved, orientation preserved|Area multiplied by 32|Each shear preserves signed area and each reflection changes its sign. Five reflections give a negative sign.
If T(1, m) is parallel to (1, m), what is the product of the two possible slopes?|−1|2|1|−2|Parallelism requires 1 + 2m = m². The product of roots is the constant term of m² − 2m − 1.

Restricted codes
A code is a length-six sequence of letters A, B and C, each used twice. All such codes are equally likely before restrictions. Two equal letters touching form a pair. The first and last positions do not touch.
How many codes have no restriction?|90|720|120|60|Choose A positions in 15 ways, B positions in 6, then C is forced.
How many have A touching but B separated, with C unrestricted?|18|24|12|30|Contract AA for 5!/(2!2!) = 30 codes. Remove the 4!/2! = 12 with BB too.
How many have exactly two touching pairs?|18|12|24|36|Choose the separated letter in three ways. For each, 12 arrangements have the two blocks and six also join the last pair.
How many have no touching pairs?|30|24|36|18|Inclusion-exclusion gives 90 − 3×30 + 3×12 − 6 = 30.
Given that no equal letters touch, how likely are the ends equal?|1/5|1/3|2/5|1/6|Pick the end letter in three ways. The four interior positions must alternate the other two letters. Six of 30 qualify.

An iterative search
Start with integers L = 1, H = 100. While L < H, query m = floor((L + H)/2). A yes means the hidden threshold t ≤ m, so set H = m. Otherwise set L = m + 1. The threshold is an integer in the initial interval.
What interval remains after no, yes, no, yes?|64–69|63–69|64–68|63–68|The pivots are 50, 75, 63, 69. The third no sets L = 64.
For t = 64, how many total queries are made?|7|6|8|5|From 64–69 the pivots 66, 65 and 64 need three more queries after the first four.
How many thresholds finish in exactly six queries?|28|36|64|72|After six balanced splits there are 64 intervals of size one or two. With 100 elements, 36 intervals have size two, leaving 28 singletons.
For uniform t, what is the mean query count?|6.72|6.36|6.50|6.28|28 values cost six and 72 cost seven. Weight by threshold counts, not intervals.
If the no update becomes L = m and all else stays, which threshold still terminates?|1 only|100 only|Every odd value|No value|For t > 1 the lower endpoint always stays below t, while H stays at least t. For t = 1 every answer is yes.

Submerged cable
A sealed rigid sphere of volume 0.03 m³ and mass 18 kg is held under water by a cable to the bottom. Water density is 1,000 kg/m³. Use g = 10 m/s². For motion ignore drag and added fluid inertia. A second liquid of density 750 kg/m³ can cover the water.
With the sphere fully in water, what cable tension is required?|120 N|180 N|300 N|480 N|Displaced water weighs 300 N. Subtract the sphere’s 180 N weight.
Half the sphere is in each liquid, fully immersed. What tension is needed?|82.5 N|90 N|97.5 N|112.5 N|The displaced mass is 0.015×(1,000 + 750) = 26.25 kg. Subtract 18 kg and multiply by 10.
Starting fully in water at rest, how fast is it moving after rising 0.3 m entirely in water once cut?|2 m/s|4 m/s|√6 m/s|1 m/s|Net work is 120×0.3 = 36 J, equal to 9v².
What fraction of the volume is above the liquid at rest in a deep layer of the lighter liquid alone?|1/5|4/5|2/5|1/4|Mean sphere density is 600. It needs 600/750 of its volume submerged.
How much internal ballast makes it neutrally buoyant with one third of its volume in water and the rest in the lighter liquid?|7 kg|5 kg|6 kg|8 kg|The displaced mass is 10 + 15 = 25 kg. The original mass is 18 kg.

Accelerating belt
A belt begins at rest, speeds up uniformly at 2 m/s² for 4 s, holds that speed for 3 s and decelerates uniformly to rest over 2 s. A marker starts on the belt at t = 0. Ignore slip. The belt is straight and long enough.
When has the marker covered half its total distance?|5 s|4.5 s|5.5 s|6 s|The three distances are 16, 24 and 8 m. Half is 24 m, reached 1 s into the plateau.
A second marker is added at the same starting point at 3 s. What separation remains at 9 s?|9 m|6 m|12 m|15 m|The first travels ½×2×3² before the second joins. Their later velocities match.
What is the average speed for the first marker between 2 s and 8 s?|7 m/s|6 m/s|22/3 m/s|20/3 m/s|Positions are 4 and 46 m. Divide 42 m by 6 s.
A separate runner starts at the origin at t = 0 with constant speed 5 m/s. When does the belt marker first catch the runner after falling behind?|16/3 s|5 s|6 s|20/3 s|At 4 s the deficit is 4 m. Relative speed is then 3 m/s, taking 4/3 s.
How long after the belt stops does the runner reach the marker’s final position?|0.6 s|0.4 s|1.2 s|1.6 s|At 9 s the runner has covered 45 m. The remaining 3 m take 3/5 s.

Parallel filters
A fluid passes through either filter P or Q. Flow rate equals pressure drop divided by resistance. P has resistance 6 and Q has 3 in compatible units. The parallel pair is in series with a supply pipe of resistance 2. Total pressure drop is fixed at 24. All flow leaving the pipe enters the filters.
What is the rate through Q?|4|6|8|2|Equivalent filter resistance is 2. Total flow 6 splits in a 1:2 ratio.
Q clogs to resistance 6. What is the new pressure drop across P?|14.4|12|9.6|16|Parallel resistance becomes 3. The filters take 3/5 of the 24 pressure drop.
How does the flow through P change under that clog?|Rises 20%|Falls 20%|Rises 50%|Unchanged|Flow changes from 12/6 to 14.4/6. A smaller total flow leaves more pressure for P.
What must Q’s resistance become for total rate to be 5?|5.25|4.5|5.6|7|Filters must contribute 24/5 − 2 = 2.8. Thus 1/Q = 1/2.8 − 1/6 = 4/21.
With original filters, what supply pipe resistance would make flow through Q exactly 3?|10/3|4|8/3|6|Q has twice P’s flow so total is 4.5. Subtract filter resistance 2 from 24/4.5.

Inventory under risk
Daily demand is 40, 60, 80 or 100 copies with probabilities 0.15, 0.35, 0.30 and 0.20. Copies cost €4, sell for €9, and are salvaged for €1 if unsold. No other costs. Order before observing demand.
What is expected demand?|71|70|69|72|Weighted terms are 6, 21, 24 and 20.
At order size 80, how many unsold copies are expected?|13|9|17|10|Surpluses 40 and 20 occur with probabilities 0.15 and 0.35, giving 6 + 7.
What is expected profit at 80 copies?|€296|€283|€319|€335|Sell 67 and salvage 13 on average. Compute 67×9 + 13 − 320.
Which order maximises expected profit?|80|60|100|70|Each extra copy needs sale probability above (4 − 1)/(9 − 1) = 3/8. Through 80 it is at least 1/2, then falls to 1/5.
How much is perfect demand information worth per day?|€59|€39|€45|€71|With no surplus or shortage earn €5 on each of 71 average copies. Compare €355 with €296.

Deferred payments
A firm discounts future cash by dividing by 1.25 per year. Project A costs 100 today, pays 75 at year one and 100 at year two. Project B costs 80 today and pays 150 only at year two. All values are in thousands. Projects are indivisible.
What is A’s net present value?|24|20|28|40|Discount factors are 0.8 and 0.64. Sum −100 + 60 + 64.
By how much does A’s net present value exceed B’s?|8|4|12|16|B is worth −80 + 96 = 16. A is worth 24.
What year-two payout would make B tie A?|162.5|160|175|156.25|B needs discounted receipts of 104. Divide by 0.64.
If A’s first payout is delayed to year two without changing its amount, which project leads and by how much?|B by 4|A by 4|B by 12|A by 8|A becomes 175×0.64 − 100 = 12. B remains at 16.
At what positive annual discount rate does original A break even?|Approximately 44%|25%|50%|75%|Let z = 1 + rate. Solve 100z² − 75z − 100 = 0. The positive root is about 1.443.

The product mix
A shop sells standard kits at €50 with €30 variable cost and premium kits at €80 with €44 variable cost. A normal bundle is three standard and two premium. Monthly fixed cost is €6,600. Ignore taxes.
How many complete normal bundles are needed to break even?|50|55|45|60|Contribution per bundle is 3×20 + 2×36 = 132. Divide 6,600 by 132.
At 60 bundles, by what percentage can sales volume fall before profit vanishes, assuming a fixed mix?|16⅔%|20%|10%|25%|Volume can fall from 60 to 50. Divide the reduction by current volume 60.
Holding total sales at 250 kits, how many premium sales are needed for profit of at least €800?|150|125|140|160|All standard yields 5,000 contribution. Each upgrade adds 16. Need 2,400 more.
For a promotion, premium price falls by €6 and fixed cost rises by €600. New break-even bundles?|60|55|65|54|Bundle contribution falls by 12 to 120. Divide 7,200 by 120.
Under original costs and mix, a 10% rise in volume from 60 bundles raises profit by what percentage?|60%|10%|50%|20%|Profit starts at 1,320. Six more bundles contribute 792. Divide 792 by 1,320.

Sampling by district
A population comprises 8,000 urban and 2,000 rural residents. Independent simple random samples of 200 from each district report 120 urban and 60 rural supporters. Treat the population proportions by district as known. Ignore finite population corrections.
What is the district-weighted support estimate?|54%|45%|48%|51%|Combine 0.8×0.6 and 0.2×0.3.
What is the unweighted estimate minus the weighted one?|−9 points|+9 points|−6 points|+6 points|Raw support is 180/400 = 45%. Oversampling the lower-support district pulls the estimate down.
How many sampled rural supporters would raise the weighted estimate to 56%, holding urban results fixed?|80 total|64 total|70 total|100 total|Urban contributes 48 points. Rural must contribute eight, requiring 40% of 200.
A sample observation from urban represents how many times as many residents as one from rural?|4|2|1/4|16|Expansion weights are 8,000/200 = 40 and 2,000/200 = 10.
Variance contributions are W²p(1−p)/n for each district with population share W. Roughly what is the urban-to-rural contribution ratio?|18.3|4.6|16.0|9.1|The squared weights give 16 and the variance factors give 0.24/0.21. Their product is about 18.3.

Selective reporting
A lab runs four independent tests of true null hypotheses, each with false-alarm probability 0.10. It initially reports only experiments with at least one alarm. A later protocol reports all tests and can set a common threshold α.
What is the original probability that an experiment is reported?|0.3439|0.4000|0.6561|0.2916|Subtract the no-alarm probability 0.9⁴ from one.
What is the probability of exactly one alarm before selection?|0.2916|0.3439|0.0729|0.4000|Choose the alarming test in four ways and multiply 0.1 by 0.9³.
Among reported experiments, roughly what fraction show multiple alarms?|15.2%|5.23%|29.16%|34.39%|Remove 0.2916 from 0.3439, then divide by 0.3439 to condition on reporting.
Which per-test threshold guarantees at most 5% chance of any false alarm even if dependence is unknown, using the sum bound?|0.0125|0.025|0.05|0.0128|Four marginal probabilities sum to 4α. Set that upper bound equal to 0.05.
Under independence, what is the largest α giving at most 5% chance of any alarm?|1 − 0.95^(1/4)|0.05^(1/4)|1 − 0.95⁴|0.05/4|Require (1 − α)⁴ ≥ 0.95. Taking a fourth root yields the exact limit.

A mediator under debate
In a randomised study, tutoring T may affect practice time M and final score Y. Prior motivation U affects M and Y but is independent of T. The proposed arrows are T → M, T → Y, M → Y, U → M and U → Y. U is unmeasured. Scores are observed for everyone.
Which contrast directly estimates the total effect of assignment?|Mean Y by randomised T, without adjusting for M|Mean Y by T among high M only|Mean M by T|Mean Y by M ignoring T|Randomisation balances baseline causes in expectation. Leaving M free retains the indirect pathway.
What does conditioning on M do to T → M ← U → Y?|Opens a noncausal path between T and Y|Blocks a pre-existing backdoor path from T|Randomises U within levels of M|Eliminates the direct effect|M is a common effect of T and U. Stratifying on it can associate its causes.
Which variable is a confounder of the M to Y relationship even within T groups?|U|T after fixing T|Y|No variable|U is a common cause of M and Y that remains unmeasured within treatment groups.
If the arrow M → Y were absent, which conclusion would still follow from the remaining arrows?|Conditioning on M could distort the T contrast.|M would cease to be influenced by T.|M would be independent of U.|The total T effect would have to vanish.|The collider path through M and U remains, and the direct arrow T → Y remains.
Which redesign best estimates the effect of T at a fixed practice duration?|Randomise T and enforce the same M for all participants.|Select only participants who naturally choose M = 5.|Regress Y on T and observed M alone.|Compare high and low M within controls.|Setting M externally avoids selecting participants on their natural response to T and U.`,
`A branching process
Begin with one live cell. At each round, independently for each live cell, it disappears with probability 1/3 or is replaced by two live cells with probability 2/3. Zero cells stays zero. Round zero is the start.
What is the probability of zero cells after two rounds?|11/27|1/9|5/9|7/27|Either the first cell disappears or it splits and both daughters disappear. Add 1/3 and (2/3)(1/3)².
What is the probability of exactly two live cells after two rounds?|8/27|4/9|4/27|2/9|The first splits, then exactly one daughter splits. Multiply 2/3 by 2×(2/3)(1/3).
Given survival through two rounds, what is the expected number of cells at that point?|3|8/3|16/9|10/3|Counts two and four have equal probabilities 8/27 each. Conditional on survival, average them.
Which recurrence gives the probability qₙ of extinction by round n, with q₀ = 0?|qₙ₊₁ = 1/3 + 2qₙ²/3|qₙ₊₁ = (1/3 + 2qₙ/3)²|qₙ₊₁ = 1/3 + 2qₙ/3|qₙ₊₁ = qₙ² + 1/3|After a split both independent family lines must die within the remaining n rounds.
If extinction probability is the smallest nonnegative fixed point of that recurrence, what is the probability of survival forever?|1/2|1/3|2/3|0|Solve 2q² − 3q + 1 = 0. The smaller root is 1/2. Take its complement.

Distances in a plane
Let A = (−2, 1), B = (4, 3) and P = (t, 2t − 1). Use ordinary Euclidean distance. A moving point travels along P as t increases by one each second.
At what t is P equidistant from A and B?|6/5|1|3/2|4/5|Midpoint is (1,2). A perpendicular bisector has equation 3(x − 1) + (y − 2) = 0. Substitute P.
What is the squared distance from P to A in terms of t?|5t² − 4t + 8|5t² + 4t + 8|5t² − 8t + 4|5t² − 4t + 4|Expand (t + 2)² + (2t − 2)².
What minimum squared distance from P to A can be reached?|36/5|32/5|8|34/5|The quadratic has its vertex at t = 2/5. Substitute to get 8 − 4/5.
When are A, B and P collinear?|8/5|6/5|7/5|2|The line through A and B is 3y = x + 5. Replace y with 2t − 1 to get 5t = 8.
At what rate does the triangle’s area increase after P crosses AB?|5 units²/s|10 units²/s|√5 units²/s|3 units²/s|Twice the area is the absolute determinant of (6,2) and (t + 2, 2t − 2), giving the absolute value of 10t − 16.

Logical switches
Each switch A, B, C, D, E is on or off. Exactly three are on. A on implies B off. C is on exactly when A and D differ. E on implies B on. No converse is assumed unless stated.
Which complete list of on switches is possible?|B, C, D|A, C, D|A, B, C|B, D, E|With A off and D on, C must be on. B can join them. Each alternative violates a rule.
How many configurations satisfy all rules?|1|2|3|4|A on would exclude B and E and permit just one of C and D. Thus A is off, C equals D and both must be on. Choose B or E, but E requires B, so only B works.
If exactly two switches instead are on, how many configurations are possible?|4|2|3|5|With A on, choose C or D. With A off, use CD or BE. This gives four configurations.
With exactly three on, drop only the rule E implies B. How many configurations now work?|4|2|3|5|With A on choose E and one of C or D. With A off choose CD and either B or E.
With exactly three on, instead reverse the implication E implies B to B implies E. Which switch is then on in every valid configuration?|E|A|C|D|With A off, CD must be joined by E since B requires E. With A on, B is off and exactly one of C and D joins A, leaving E necessary.

A floating platform
A flat rectangular platform of horizontal area 12 m² and height 0.8 m floats level in fresh water of density 1,000 kg/m³. Its mass is 6,000 kg. A vertical-walled open tank on it can hold water. Ignore tank mass. Freeboard is height from waterline to deck.
How much water can be added while retaining 0.15 m freeboard?|1,800 kg|1,200 kg|2,400 kg|3,600 kg|At 0.65 m submerged the platform displaces 7,800 kg. Subtract 6,000.
With 1,200 kg of water aboard, what happens to freeboard on entering liquid of density 1,200 kg/m³?|Increases by 0.10 m|Increases by 0.12 m|Decreases by 0.10 m|Increases by 0.20 m|Submerged depth changes from 7,200/12,000 to 7,200/14,400, or 0.6 to 0.5 m.
In fresh water, a 900 kg metal load of volume 0.15 m³ is moved from the deck to hang fully submerged under the platform. How much does the deck rise?|1.25 cm|7.5 cm|6.25 cm|12.5 cm|Buoyancy on the load supports 150 kg equivalent. Divide 0.15 m³ by 12 m².
If the submerged load cable is then cut, how much farther does the deck rise?|6.25 cm|7.5 cm|1.25 cm|5 cm|The remaining effective load is 750 kg. Divide by 12,000 kg/m.
Starting empty in fresh water, rain enters the tank through a 3 m² opening at 20 mm/h. How long until freeboard falls to 0.20 m, assuming adequate tank capacity?|20 h|5 h|10 h|25 h|The platform needs 1,200 kg to sink 0.1 m. Rain supplies 0.06 m³ or 60 kg per hour.

Two-stage cooling
An object starts at 100°C. In room A each minute it loses 25% of its excess above 20°C. In room B it loses 50% of its excess above 40°C. Let AB denote one minute in A followed by one minute in B. Use these rules even for negative excess.
What is the temperature after AB?|60°C|55°C|57.5°C|65°C|A maps 100 to 80. B halves the remaining 40-degree gap to 40.
By how much is the result of BA below that of AB for any starting temperature?|2.5°C|5°C|0°C|7.5°C|AB sends x to 0.375x + 22.5 and BA to 0.375x + 20. The slopes cancel.
What is the limiting temperature measured after each repeated AB cycle?|36°C|30°C|32°C|40°C|Solve x = 0.375x + 22.5, so 0.625x = 22.5.
How far above that limit is the temperature after three complete AB cycles?|3.375°C|9°C|2.25°C|4.5°C|The initial gap is 64. Multiply by (3/8)³.
With two A minutes and two B minutes in any order, which sequence gives the highest final temperature?|AABB|BBAA|ABAB|BAAB|Each exchange of adjacent BA for AB adds 2.5 before later positive multipliers. Move both B minutes to the end.

A pulse travels
A pulse travels at 300 m/s in layer X and 600 m/s in layer Y. It crosses X then Y at normal incidence and reflects off the far wall. A receiver at the start records the interface echo after 0.04 s and the far-wall echo after 0.10 s. Ignore delays at reflection.
How thick is layer Y?|18 m|36 m|30 m|9 m|The extra round trip lasts 0.06 s. Multiply half this by 600.
What is mean speed along the full round trip?|480 m/s|450 m/s|400 m/s|500 m/s|X is 6 m thick. Total distance is 2×24 = 48 m in 0.10 s.
X thickens by 3 m at the expense of Y, keeping total depth constant. What is the new far echo time?|0.11 s|0.12 s|0.09 s|0.105 s|Extra time is 2×3×(1/300 − 1/600) = 0.01 s.
With original depths, both speeds increase by 20%. What is the new gap between echoes?|0.05 s|0.048 s|0.072 s|0.0833 s|Divide the original gap 0.06 by 1.20 because times scale inversely with speed.
If the original measured times both include the same unknown additive delay, what is still uniquely determined?|Thickness of Y|Thickness of X|Total depth|Mean round-trip speed|The common delay cancels only in the difference of echo times, isolating travel in Y.

A shared warehouse
Annual demands for P and Q are 3,600 and 1,600 units. Each product order costs €50 and annual holding is €4 per average unit. Average stock is half the order size. Use continuous quantities x and y. Warehouse policy requires x + y ≤ 400. Ignore purchase costs.
Ignoring the limit, what order sizes minimise combined cost?|300 and 200|180 and 80|600 and 400|240 and 160|Balance 180000/x against 2x and 80000/y against 2y. The resulting square roots are 300 and 200.
With x + y fixed at 400, which ratio x:y minimises cost?|3:2|9:4|2:1|1:1|Equalise 180000/x² and 80000/y². Their coefficient ratio 9:4 gives a root ratio 3:2.
What is the minimum annual operating cost under the limit?|€2,050|€2,000|€2,100|€2,250|At 240 and 160 the order costs are 750 and 500. Holding adds 800. Both sizes are below their unrestricted optima so the limit binds.
What is the most worth paying annually to raise the limit to 500?|€50|€100|€250|€450|Unrestricted total cost is twice 2×(300 + 200) = 2,000. Compare with 2,050.
If both order fees fall to €32, what is the new optimum under the original limit?|240 and 160|192 and 128|300 and 100|200 and 200|Each unrestricted size scales by √(32/50) = 0.8. The new sum is exactly 400.

Pricing experiments
Demand is q = 240 − 4p at price p between €0 and €60. Unit variable cost is €12. Fixed cost is €1,600. All demanded units are sold unless a capacity ceiling is specified. Treat units and prices as continuous.
Which price maximises operating profit?|€36|€30|€42|€24|Contribution is 4(p − 12)(60 − p). Its factors balance at the midpoint 36.
What is maximum profit?|€704|€2,304|€560|€800|Sell 96 with unit margin 24. Subtract 1,600 from 2,304.
How far can price move in either direction from its optimum before profit falls by €100?|€5|€10|€2.50|€4|Completing the square gives profit 704 − 4(p − 36)². Set the lost amount to 100.
If capacity is 72, which price maximises profit?|€42|€36|€48|€40|Charge the highest price still selling 72, namely (240 − 72)/4. Above this price unconstrained profit decreases.
With unlimited capacity and a new €8 per-unit levy, by how much does optimal sales volume fall?|16|32|8|24|Effective cost becomes 20. Optimal price rises halfway by 4, reducing demand by 4×4.

Make or buy
A workshop needs 1,200 parts. Making costs €7 per part plus €3,600 setup if any are made. Buying costs €11 per part for the first 800 purchased and €9 thereafter. A made part takes 2 machine hours. Initially 2,400 hours are available.
How much does making all save versus buying all?|€400|€1,200|€800|€2,000|Make for 8,400 + 3,600 = 12,000. Buy for 8,800 + 3,600 = 12,400.
How much does making 800 and buying 400 cost?|€13,600|€12,800|€13,200|€12,000|Pay setup 3,600 plus 5,600 for production and 4,400 to buy.
What is the smallest whole number of parts to make so total cost is strictly below buying all?|1,101|901|1,100|1,001|The first 400 made replace €9 parts, saving €800. Then save €4 each. More than 700 further units are needed to recover the remaining €2,800.
If only 2,000 hours are available, what is the lowest achievable cost?|€12,400|€12,800|€12,000|€13,600|Capacity allows 1,000 made, below the threshold. Buying all avoids setup.
With full capacity, above what alternative earnings per machine hour is buying all strictly preferable to making all?|€1/6|€1/3|€1/2|€2/3|The €400 saving consumes 2,400 machine hours. Divide to obtain the opportunity-cost threshold.

An imperfect survey
A binary survey item has sensitivity 80% among true supporters and specificity 90% among true opponents. Assume these rates apply equally to both samples unless changed explicitly. The observed positive fractions are 52% in A and 38% in B.
What true support proportion in A is consistent with these rates?|60%|65%|52%|56%|Observed positive fraction is 0.1 + 0.7p. Solve 0.52 = 0.1 + 0.7p.
What is the corrected support gap A minus B?|20 points|14 points|17.5 points|10 points|The common false-positive intercept cancels. Divide 0.14 by 0.7.
Among reported positives in B, what proportion truly support?|16/19|4/5|3/19|8/13|True support is 40%. True positives are 0.8×0.4 = 0.32 out of 0.38.
If sensitivity in B were 60% with the same specificity, what corrected gap would remain?|4 points|10 points|−4 points|14 points|B now has (0.38 − 0.10)/0.50 = 56% support, against A’s 60%.
Which validation approach best tests the equal-error assumption?|Obtain independent true status for a random subsample in each group, including negative responses.|Verify positives only in both groups.|Compare group sample sizes.|Repeat the same item without a reference.|Both kinds of error need truth labels for positive and negative responses in each population.

An invitation trial
Students are randomly invited to a workshop or left uninvited. In the invited arm 70% attend and mean score is 76. In the other arm 20% attend and mean score is 70. Assume no interference, no direct invitation effect beyond attendance and no student who attends only when uninvited.
What is the effect of assignment on mean score?|6|12|8.4|4.2|Use the two randomised arms directly. Their means differ by six.
What proportion would attend only if invited?|50%|70%|20%|30%|Without reverse responders, the change in attendance 0.70 − 0.20 equals the share induced to attend.
What is the estimated attendance effect for students induced by invitation?|12|6|30|8.57|Only half change attendance. Divide the six-point assignment effect by 0.5.
What share would never attend under either assignment?|30%|20%|50%|10%|All who would ever attend do so when invited, under the no-reverse-response premise. Take the complement of 70%.
If invitation itself adds one point to every invited student independently of attendance, what corrected effect applies to induced attendees?|10|11|14|5|Remove one point from the assignment difference before dividing by 0.5.

Evaluating a forecast
A weather service issues probabilities. The loss on a day is (forecast − outcome)², with rain coded 1 and dry coded 0. Lower mean loss is better. Forecasts are grouped below.~Forecast,Days,Rainy days~0.2,50,5~0.6,30,18~0.9,20,16
What is the overall rain rate?|39%|42%|45%|57%|There are 5 + 18 + 16 = 39 rainy days among 100.
What is the mean loss in the 0.2 group?|0.10|0.04|0.16|0.09|Weight 0.64 by 0.1 and 0.04 by 0.9.
What is the mean loss across all groups?|0.156|0.144|0.169|0.132|Total losses are 5, 7.2 and 3.4. Divide 15.6 by 100.
Replacing each forecast by its group’s observed frequency lowers mean loss by how much on these data?|0.007|0.010|0.014|0.003|Group loss reduction equals squared calibration gap. The 0.1 gaps occur on 70% of days.
Why might the loss reduction overstate gains next season?|The recalibration used outcomes from the same days on which it was evaluated.|Squared loss ignores dry days.|A probability cannot equal a past frequency.|The highest forecast has fewer observations, making evaluation impossible.|Fitting and evaluating on identical outcomes rewards sample noise. Held-out seasons test generalisation.`,
`Circular arrangements
Six distinct analysts A through F sit around a round table. Rotations count as the same arrangement, reflections as different. A and B must sit opposite each other. C and D must not be adjacent. All arrangements obeying both rules are equally likely.
How many arrangements satisfy both rules?|16|12|8|20|Fix A and B. The four other seats form two adjacent pairs. Of 24 arrangements, 2×2×2 = 8 seat C and D in the same pair.
Given the rules, how likely is C opposite D?|1/2|1/3|2/3|1/4|Once C sits, D can take either of the two seats across the A–B line. One is opposite.
If C sits beside A, what is the chance D also sits beside A?|1/2|1/4|1/3|0|On the other side of the A–B line exactly one legal seat for D touches A.
How many valid arrangements also place E immediately clockwise from A?|4|6|8|2|E fills one of four free seats. The other seat on that side must be C or D, and the opposite side has two possible orders.
If C is opposite D, what must be true?|E is opposite F.|E sits next to A.|C sits clockwise next to B.|E is adjacent to F.|The A–B and C–D pairs occupy two diameters, leaving the third diameter for E and F.

A recurrence with a hidden pattern
Set a₀ = 2 and a₁ = 5. For n ≥ 1 define aₙ₊₁ = 3aₙ − 2aₙ₋₁. A logger stores only the final decimal digit of each term, beginning at n = 0.
What is a₅?|95|47|96|97|Differences double from 3 to 6, 12, 24 and 48. Add these to 2.
Which formula holds for every n ≥ 0?|3×2ⁿ − 1|2×3ⁿ|3×2ⁿ + 1|2ⁿ⁺¹ + n|Summing differences gives 2 + 3(2ⁿ − 1). This simplifies to 3×2ⁿ − 1.
What digit is logged at index 2026?|1|5|3|7|Positive powers of 2 end in 2, 4, 8, 6 cyclically. Index 2026 leaves remainder 2 modulo 4. Compute 3×4 − 1.
Among indices 0 through 100 inclusive, how often is digit 7 logged?|25|24|26|20|Digit 7 occurs when 2ⁿ ends in 6, precisely at positive multiples of four. The starting term is 2.
What is the remainder of a₁₀₀ when divided by 7?|5|2|3|6|Powers of 2 modulo 7 cycle 2, 4, 1. Index 100 has remainder one modulo three. Use 3×2 − 1.

A triangular region
A point (X, Y) is uniformly distributed over the triangle bounded by x = 0, y = 0 and x + 2y = 6. Boundary lines have probability zero. Probabilities equal area fractions.
What is P(X > 2)?|4/9|2/3|1/3|5/9|The remaining triangle has linear scale 4/6 and hence area fraction 4/9.
What is P(X > 2 and Y > 1)?|1/9|2/9|1/6|1/4|Translate the corner to (2,1). Remaining intercept budget is 6 − 2 − 2 = 2, so the area ratio is (2/6)².
What is P(Y > 1 given X > 2)?|1/4|4/9|1/3|1/9|Divide the joint area fraction 1/9 by 4/9.
What is P(Y > X)?|1/3|1/2|1/4|2/3|The diagonal meets the sloping edge at (2,2). The favourable triangle has vertical base 3 and horizontal altitude 2, giving area 3 of 9.
For what c is P(X + 2Y ≤ c) = 1/2?|3√2|3|2√3|4.5|Similar triangles give (c/6)² = 1/2. Take the positive root.

A draining reservoir
A vertical tank has constant horizontal area 2 m². With the inlet off, depth h in metres follows dh/dt = −0.2√h, with t in minutes. Initially h = 9. For h > 0 this means √h falls linearly by 0.1 per minute. Inlet flow adds its volume rate divided by area to dh/dt.
How long does the first half of the water take to leave with the inlet off?|30(1 − 1/√2) min|15 min|30/√2 min|7.5 min|Half the volume means depth 4.5. Square root falls from 3 to 3/√2 at 0.1 per minute.
What volume drains between minutes 10 and 20 with inlet off?|6 m³|3 m³|8 m³|10 m³|Square roots are 2 and 1, giving depths 4 and 1. Multiply the difference by 2.
What is the outflow rate at minute 15 with inlet off?|0.6 m³/min|0.3 m³/min|0.9 m³/min|0.45 m³/min|At minute 15 the square root is 1.5. Multiply 0.2×1.5 by tank area 2.
With a constant inlet of 0.8 m³/min, what depth is stable?|4 m|2 m|8 m|1.6 m|Balance 0.8 against outflow 0.4√h. A depth above 4 produces greater outflow, restoring the level.
The inlet of 0.8 m³/min is switched on at minute 20 after draining from the initial depth. What is the initial rate of depth change immediately then?|+0.2 m/min|+0.6 m/min|−0.2 m/min|0 m/min|Depth is 1. Inlet adds 0.4 m/min and the drain removes 0.2 m/min.

A coupled drive
A motor spindle turns at 1,200 rpm. A 12-tooth gear on it drives a 36-tooth gear. On the same shaft as the 36-tooth gear, an 18-tooth gear drives a 54-tooth output gear. Each external mesh reverses rotation and transmits 90% of input power. Power equals torque times angular speed.
What is the output speed and direction relative to the motor?|133⅓ rpm, same|400 rpm, opposite|133⅓ rpm, opposite|108 rpm, same|Both ratios are 1/3. Multiply speed by 1/9. Two mesh reversals restore the direction.
If motor torque is 10 N·m, what is output torque?|72.9 N·m|81 N·m|90 N·m|9 N·m|Power factor is 0.9², speed factor is 1/9. Torque multiplies by 9×0.81.
What fraction of total dissipated power is lost at the second mesh?|9/19|1/2|9/10|10/19|Of 100 input units, 10 are lost first and 9 second. Divide 9 by 19.
Replace the 18-tooth gear by a 27-tooth gear, adjusting spacing. At unchanged input and efficiencies, what happens to output torque?|Falls by one third|Rises by one half|Falls by one half|Rises by one third|Output speed rises by 27/18 at fixed output power. Torque scales by 18/27.
With original gears, how many motor revolutions produce 15 output revolutions while delivering 81% power?|135|150|109.35|166⅔|The tooth ratios determine turns even with power loss. Multiply 15 by 9.

A material test
A rod of length 2 m and area 4 mm² extends 1 mm under 400 N in the linear range. For a uniform piece, extension equals force × length divided by area × modulus E. Stress equals force divided by area. Sections in series carry the same force, and their extensions add.
What is E in GPa?|200|100|400|50|Stress is 100 MPa and strain is 0.001/2. Divide to obtain 200,000 MPa.
Replace half the length with the same material of area 2 mm². At 400 N what is total extension?|1.5 mm|2 mm|1.33 mm|0.75 mm|Half the original length extends 0.5 mm. The thinner half extends twice that.
If stress must not exceed 150 MPa anywhere in the modified rod, what is maximum force?|300 N|450 N|600 N|200 N|The smaller area governs. Multiply 150 N/mm² by 2 mm².
At that limiting force, how much energy is stored if elastic energy is half force times extension?|0.16875 J|0.3375 J|0.225 J|0.1125 J|Scale 1.5 mm by 300/400 to 1.125 mm. Multiply by 150 and convert mm to m.
What uniform area over 2 m gives the same extension at a given force as the modified rod?|8/3 mm²|3 mm²|√8 mm²|10/3 mm²|Equate 2/A to 1/4 + 1/2. The effective area is the harmonic mean.

Market transitions
Customers move annually between firms A and B. Each year 20% of A switch to B, while 30% of B switch to A. There are 10,000 customers, initially 8,000 with A. No entries or departures. Work with expected counts.
How many customers are expected with A after two years?|6,500|7,000|6,400|6,200|The update is x → 0.5x + 3,000. Apply it twice to 8,000.
What is A’s long-run market share?|60%|50%|40%|66⅔%|Balance 0.2x = 0.3(1 − x). Solve for x.
When is A’s expected count first within 100 customers of equilibrium?|Year 5|Year 4|Year 6|Year 3|The initial gap 2,000 halves each year. At year four it is 125 and at five it is 62.5.
A one-time campaign moves 400 additional B customers to A immediately after year one. How many extra A customers remain at the end of year four relative to baseline?|50|100|204.8|25|Three updates remain. The net incremental difference halves three times, accounting for both firms’ flows.
Keeping B’s switching probability fixed, what A-to-B probability gives A a steady 75% share?|10%|15%|12.5%|7.5%|Solve 0.75p = 0.25×0.3 for p.

An options contract
A bakery can reserve flour at €2 per kg by paying a nonrefundable €0.30 per kg reserved. The fee is additional to the €2 paid only on exercise. Demand is fixed at 1,000 kg. Spot prices are €1.60, €2.20 or €3.00 with probabilities 0.25, 0.50 and 0.25. Exercise only when cheaper than spot.
Without reservations, what is expected total cost?|€2,250|€2,200|€2,300|€2,150|Weighted price is 0.40 + 1.10 + 0.75 = 2.25 per kg.
What is the expected total cost if all demand is reserved?|€2,200|€2,300|€1,900|€2,050|Expected purchase price is 0.25×1.60 + 0.75×2 = 1.90. Add the fee on all kilograms.
What reservation fee per kg would make a risk-neutral buyer indifferent?|€0.35|€0.30|€0.25|€0.40|Gross expected saving is 0.5×0.20 + 0.25×1.00 = 0.35.
What minimum whole kilograms must be reserved to cap worst-case spending at €2,500 under the original fee?|715|714|500|834|At €3 spot each reservation saves €0.70 net. Divide €500 by €0.70 and round up.
Suppose the high-price probability falls to 0.15 and the middle stays at 0.50. What is the expected cost change from reserving 600 kg instead of none?|€30 increase|€30 decrease|€60 increase|No change|Gross saving per kg becomes 0.10 + 0.15 = 0.25. The fee exceeds it by 0.05 across 600 kg.

Queues and staffing
A service desk opens empty. Arrivals flow continuously at 48 people/hour for two hours, then 18/hour for three hours. Two agents each serve 15/hour. Backlog cannot fall below zero. Ignore individual variation. Total waiting burden equals area under the backlog curve.
At what time after opening does the queue reach its maximum, and how large is it?|2 h, 36|2 h, 66|3 h, 24|5 h, 36|Net growth is 18/hour for two hours. The subsequent net rate is −12 while busy.
How large is total waiting burden over the five hours?|90 person-hours|72 person-hours|108 person-hours|54 person-hours|The backlog forms a triangle of base five hours and height 36. It clears at hour five.
A third agent works only the first two hours. How long after opening until the backlog clears?|2.5 h|2.2 h|3 h|2 h|Net growth is 3/hour for two hours, then 12/hour drains the six waiting.
How many person-hours does that temporary agent save?|82.5|75|84|67.5|New backlog area is 0.5×2.5×6 = 7.5. Subtract from 90.
If waiting costs €4 per person-hour, what maximum hourly rate can be paid for those two hours without increasing total cost?|€165|€330|€150|€180|Value the saved 82.5 hours at €4 and divide by two hours of work.

Paired outcomes
A panel of 200 households answers the same yes/no item before and after a campaign. There is no control group. To test equal marginal proportions, a proposed statistic is (b − c)²/(b + c) where b and c are counts changing in opposite directions.~Before,After yes,After no~Yes,80,20~No,50,50
What is the net increase in yes responses as a percentage of the whole panel?|15 points|25 points|30 points|35 points|Yes rises from 100 to 130. Divide the net change by 200.
Among households that changed, what fraction switched to yes?|5/7|1/2|5/13|1/4|Of 70 changes, 50 move from no to yes.
What is the proposed test statistic?|90/7|9/2|30/7|900/130|Use only discordant pairs. The squared difference is 900 and denominator 70.
If ten yes-to-yes records are corrected to no-to-yes, what is the new statistic?|20|16|25|10|New discordant counts are 20 and 60. Compute 40²/80.
Even with a large statistic, what prevents a campaign-specific causal conclusion?|Time-varying influences could also shift the paired responses.|Paired data cannot measure net changes.|Households that keep their answer invalidate the sample.|The two marginal totals must be identical by design.|Pairing controls stable household differences but leaves common events over time uncontrolled.

A matched study
Investigators sample 120 cases and 120 controls matched into pairs on age. They record prior exposure. The matched odds ratio is the number of pairs with only the case exposed divided by those with only the control exposed.~Case,Control exposed,Control unexposed~Exposed,30,45~Unexposed,15,30
What is the matched odds ratio?|3|5/3|25/9|1.5|Only discordant pairs contribute. Divide 45 by 15.
What is the unmatched odds ratio from marginal exposure counts?|25/9|3|5/3|9/25|Cases have exposure odds 75/45 and controls 45/75. Divide these ratios.
If five case-only pairs were actually control-only pairs, what is the corrected matched ratio?|2|8/3|2.5|4|Move five from 45 to 15, yielding 40/20.
If 30 new pairs are both exposed, what happens to the original matched estimate?|Unchanged|Moves toward 1|Increases to 5|Falls to 2|Both-exposed pairs add no discordant information. The numerator and denominator stay fixed.
Which quantity cannot be estimated directly from these sampled counts alone?|Population disease risk among exposed people|Proportion of sampled cases exposed|Fraction of pairs with matching exposures|Exposure odds among sampled controls|The design fixes the numbers of cases and controls. Their sample proportion does not give population disease frequency.

A cluster trial
Twelve schools are randomised equally to two curricula. Each has 40 measured students. For equal cluster sizes m, assume variance inflation D = 1 + (m − 1)ρ relative to independent students, with within-school correlation ρ = 0.05. Effective sample size is total students divided by D.
What is the approximate effective sample size across all schools?|163|240|120|320|D = 1 + 39×0.05 = 2.95. Divide 480 by 2.95.
By what factor would the independent-student standard error need to be multiplied?|√2.95|2.95|1/2.95|2.95²|D multiplies variance. Standard error is its square root.
Keeping 480 students, what is the approximate effective size with 24 schools of 20 each?|246|163|320|234|New D is 1 + 19×0.05 = 1.95. Divide 480 by 1.95.
Which redesign gives more effective observations at the stated correlation?|24 schools of 20|12 schools of 50|8 schools of 80|6 schools of 100|The effective sizes are about 246, 174, 129 and 101 respectively. More independent schools outweigh the larger raw totals.
How many distinct balanced allocations of the original schools to labelled curricula are possible without blocking?|924|462|4,096|720|Choose six of twelve for the first curriculum. The rest are determined, and swapping labels gives another allocation.`,
];
