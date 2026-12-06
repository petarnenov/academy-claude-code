import { formatAthleteInformation, type TestCase } from './schema.ts';

export type PromptTemplate = (athlete: TestCase) => string;

const GUIDELINES = `Guidelines:
1. Include an accurate daily calorie total
2. Show the protein, fat and carbohydrate amounts in grams
3. Specify when to eat each meal
4. Use only foods that fit the dietary restrictions
5. List every portion size in grams
6. Keep it budget-friendly if the goal mentions a budget`;

const SAMPLE_ATHLETE = `- Height: 170 cm
- Weight: 62 kg
- Goal: improve endurance for a half marathon
- Dietary restrictions: vegetarian`;

const IDEAL_MEAL_PLAN = `Daily total: about 2,600 kcal | protein 115 g, fat 80 g, carbohydrates 360 g

07:00 Breakfast: 90 g rolled oats cooked in 300 ml milk, 1 banana (120 g), 20 g walnuts
10:00 Snack: 200 g Greek yogurt, 150 g blueberries, 15 g honey
13:00 Lunch: 150 g cooked quinoa, 150 g chickpeas, 100 g roasted peppers, 15 ml olive oil
16:00 Pre-run snack: 2 slices whole-grain bread (80 g), 30 g peanut butter
19:30 Dinner: 120 g whole-wheat pasta (dry), 150 g firm tofu, 200 g tomato sauce, 100 g spinach
21:30 Evening: 250 ml milk, 1 apple (180 g)`;

export const PROMPT_VERSIONS: Record<string, PromptTemplate> = {
  // v1: a deliberately naive baseline
  v1: (athlete) => `What should this person eat?

${formatAthleteInformation(athlete)}`,

  // v2: clear and direct - the first line states the task with an action verb
  v2: (athlete) => `Generate a one-day meal plan for an athlete that meets their dietary restrictions.

${formatAthleteInformation(athlete)}`,

  // v3: specific - guidelines list the qualities the output must have
  v3: (athlete) => `Generate a one-day meal plan for an athlete that meets their dietary restrictions.

${formatAthleteInformation(athlete)}

${GUIDELINES}`,

  // v4: XML tags separate the athlete's data from the instructions
  v4: (athlete) => `Generate a one-day meal plan for an athlete that meets their dietary restrictions.

<athlete_information>
${formatAthleteInformation(athlete)}
</athlete_information>

${GUIDELINES}`,

  // v5: one-shot - an ideal example, and why it is ideal
  v5: (athlete) => `Generate a one-day meal plan for an athlete that meets their dietary restrictions.

<athlete_information>
${formatAthleteInformation(athlete)}
</athlete_information>

${GUIDELINES}

Here is an example input with an ideal response:

<sample_input>
${SAMPLE_ATHLETE}
</sample_input>
<ideal_output>
${IDEAL_MEAL_PLAN}
</ideal_output>

This example is ideal because it starts with the calorie and macronutrient totals, gives every
meal a time, lists every food with a portion in grams, and uses only foods that fit the
restrictions.`,
};
