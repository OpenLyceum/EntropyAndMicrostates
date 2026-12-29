# Entropy and Microstates — Model

Educator-facing description of what this simulation models. Code structure and design decisions
are in [implementation-notes.md](implementation-notes.md).

## Overview

A macrostate (four heads, ten particles on the left, eight quanta in solid A) can be produced by
many microstates. Counting them, its multiplicity Ω, explains why some macrostates are seen far
more often than others, why that preference grows sharper as systems grow, and why the reverse of
a spontaneous process is never seen in a macroscopic system even though the underlying laws are
reversible.

The sim has four screens:

| Screen | Students… |
|---|---|
| **Coins** | list every head/tail sequence of a few coins, group them by head count, then toss and compare the observed frequencies with Ω(k)/2ᴺ. |
| **Free Expansion** | predict which of two gases will fluctuate more as a fraction of its size, remove the partitions, and compare the measured spread of the left-side fraction with 1/(2√N). |
| **Energy Sharing** | find the split of quanta between two Einstein solids with the largest Ω_A Ω_B, check it, then let the solids exchange energy and see where they spend their time. |
| **Time Reversal** | run a small hard-disk gas, reverse every velocity, and compare the return of an exact copy with that of a copy in which one disk's velocity was turned by a tiny angle. |

## Quantities and units

| Quantity | Meaning | Unit |
|---|---|---|
| N | Number of coins, particles or oscillators | count |
| k | Number of heads showing | count |
| q, q_A, q_B | Energy quanta in total and in each Einstein solid | count |
| Ω | Multiplicity of a macrostate | count of microstates |
| S/k | Entropy of a split divided by Boltzmann's constant (Energy Sharing) | dimensionless |
| f = n_left / N | Fraction of particles in the left half of a box | dimensionless |
| Length, speed | Positions and velocities in the gas boxes | box heights, box heights per second |
| t, T | Simulation time, and the time of the velocity reversal | s |
| 10ⁿ | Angle by which one disk's velocity is turned | rad |
| Return error | RMS distance of the disks from their starting positions | disk diameters |

The gas box sizes and speeds are model values chosen for visibility and do not represent a
particular real gas.

## Coins

N fair coins, N = 1 to 10 (default 4). A microstate is one ordered sequence of heads and tails;
there are 2ᴺ. The macrostate "k heads" has multiplicity

  Ω(k) = C(N, k) = N! / (k! (N − k)!)

and, with every microstate equally likely, probability Ω(k)/2ᴺ.

- The microstate table lists every sequence for N ≤ 6 (up to 64 sequences), with one column per
  head count. Above that it shows only Ω(k) for each head count.
- Students toss once, toss 100 at a time, or let the sim toss 5 times per second (50 with the fast
  setting). The bar chart shows observed frequency per head count, and students can overlay markers
  at Ω(k)/2ᴺ.
- Turning a single coin by hand changes the microstate shown and adds nothing to the tallies.
- Changing N clears the tallies.

## Free Expansion

Two boxes, aspect 2 : 1, each starting with its N particles confined to the left half by a
partition. N is chosen from 2, 4, 10, 40, 100, 400 (defaults: A = 10, B = 400). Particles are
non-interacting points; velocity components are drawn from a normal distribution of standard
deviation 0.5 box heights per second, and particles reflect off the walls.

The fraction f = n_left / N is sampled every 0.25 s. Samples taken less than 8 s after the
partitions are removed are discarded as the transient. Once at least 40 samples are in (about 18 s
after removal), the table shows the standard deviation of f about its measured mean and the
percentage of samples with every particle on the left. The graph covers the last 40 s, while the
statistics use every sample from the end of the transient on.

Each particle is independently on the left with probability ½, so n_left is binomial and

  σ_f = 1 / (2√N),   P(all left) = 2⁻ᴺ.

Students can reveal these theoretical values in the table once the partitions are removed. The
prediction they made is locked in at removal. It is judged against theory, and the verdict appears
only when the box with fewer particles also has the larger measured spread. Until then the sim
reports that the measurement does not yet show a clear difference. When both boxes hold the same
number of particles, "About the same" is the correct answer and the verdict appears as soon as
there are 40 samples.

## Energy Sharing

Two Einstein solids of N_A and N_B oscillators (1 to 20 each; defaults 4 and 8) share q quanta
(0 to 40, default 12). The number of ways to place q indistinguishable quanta in N oscillators is

  Ω(N, q) = C(q + N − 1, q).

For the split q_A, q_B = q − q_A, the combined multiplicity is Ω_A(q_A) Ω_B(q_B), and the
probability of that split is its share of the total over all splits,
Ω_total = C(q + N_A + N_B − 1, q).

Readouts give Ω_A, Ω_B, their product, Ω_total, the probability of the current split and its
entropy in units of Boltzmann's constant, S/k = ln(Ω_A Ω_B). Counts of a million or more appear in
scientific notation. Students move quanta between the solids and check individual splits to learn
whether each is the most probable. The last five checks are listed, and every split tied at the
peak counts as most probable. After the first check, students can overlay the probability of every
split as markers on the bar chart.

**Exchange dynamics.** Each step picks an ordered pair of distinct oscillators at random from both
solids together; if the first holds a quantum, one quantum moves to the second, otherwise nothing
changes (the step still counts). This rule is symmetric between any two microstates it connects, so
over a long run every microstate is equally likely and the fraction of steps spent at each split
approaches the multiplicity prediction. Successive steps are strongly correlated, so this takes a
long run. The sim runs 20 exchange steps per second at normal speed and 400 with the fast setting.
The tally includes the early steps leading away from the starting split. Changing N_A, N_B or q
rebuilds the system with all quanta in solid A, so the approach to the likely split is visible.

## Time Reversal

A 2 × 1 box of equal hard disks of radius 0.05 (4 to 24 disks, default 10) with elastic collisions
between disks and with the walls. The disks start on a grid in the left half with normally
distributed velocity components (standard deviation 0.4 box heights per second), shifted to zero
total momentum.

The gas is integrated event by event: the sim solves for the exact time of the next collision,
moves every disk in a straight line to it, and applies the collision. Two copies run together:

- the **exact** copy has every velocity reversed;
- the **nudged** copy is reversed too, and one tagged disk's velocity is then turned by 10ⁿ
  radians, n from −14 to −2 (default −6). Only its direction changes.

Both are run for the same time T that the gas ran forward. The return error is the RMS distance of
the disks from their starting positions, in disk diameters. Errors below 10⁻³ diameters count as a
clean return and are colored differently from larger ones. Each completed trial is added to a
table (last five kept) with T, the number of collisions between disks before reversal, the nudge,
and both errors. Restarting reuses the same initial state, so trials can be compared directly.

With the default settings, both copies come home after a short run. After a longer run with more
collisions, the nudged copy fails while the exact copy still returns (for example when reversing
at T = 6 s). After a long enough run (for example T = 20 s) even the exact copy fails, because
floating-point roundoff is itself a relative perturbation of about 10⁻¹⁶ that collisions amplify.
The times at which this happens depend on the number of disks and the size of the nudge. The exact
copy serves as the numerical baseline for judging the nudged one.

## Simplifications and assumptions

- Coins are fair and independent. Every screen draws its random numbers from a seeded
  pseudo-random generator, so a session is repeatable after Reset All.
- The free-expansion gas has no collisions between particles. The ½ probability per particle and
  the binomial spread describe this ideal gas in equilibrium; a real dilute gas gives the same
  statistics but reaches them through collisions.
- The free-expansion statistics are time averages of correlated samples, so the measured σ_f
  scatters around the theory by more than independent samples would. More samples narrow it.
- Einstein solids have identical oscillators, and the exchange rule is an abstract model of thermal
  contact that does not describe the dynamics of any particular material. Probabilities come from
  counting microstates directly, without the Stirling approximation.
- The hard-disk gas is two-dimensional, has few disks and no thermostat. The reversibility of the
  exact copy is limited only by double-precision arithmetic, which the activity uses on purpose.
- Entropy itself, S = k ln Ω, appears only as a readout on the Energy Sharing screen and is not
  plotted. The other screens work with multiplicities, probabilities and fluctuations.

## References

- D. V. Schroeder, *An Introduction to Thermal Physics* (Addison-Wesley, 2000), ch. 2: two-state
  systems, Einstein solids, interacting solids and the multiplicity of a split.
- T. A. Moore and D. V. Schroeder, "A different approach to introducing statistical mechanics,"
  *Am. J. Phys.* 65, 26–36 (1997): the Einstein-solid exchange model.
- B. J. Alder and T. E. Wainwright, "Studies in molecular dynamics. I. General method,"
  *J. Chem. Phys.* 31, 459–466 (1959): event-driven hard-sphere dynamics.
- [Baton's list of future simulations](https://github.com/OpenLyceum/Baton/blob/main/doc/future-simulations.md#entropy-and-microstates),
  "Entropy and Microstates": the activity list this sim implements.
