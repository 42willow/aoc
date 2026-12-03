// type Light = {
//   state: boolean;
//   joltage: number;
// };

type Button = number[];

type Machine = {
  lights: boolean[];
  buttons: Button[];
};

export function parse(input: string): Machine[] {
  const re = /^(?<lights>\[.*\]) (?<buttons>\(.*\)) (?<joltage>{.*})$/;
  let output: Machine[] = [];

  for (const line of input.split("\n").slice(0, -1)) {
    const match = re.exec(line);
    const groups = match?.groups;

    const lights = groups?.lights
      ?.split("")
      .slice(1, -1)
      .map((char) => {
        if (char === "#") return true;
        return false;
      });

    const buttons = groups?.buttons
      ?.split(" ")
      .map((x) => x.slice(1, -1))
      .map((x) => x.split(",").map((x) => parseInt(x)));

    if (!match || !groups || !lights || !buttons)
      throw new Error("error parsing, no match for line found");

    output.push({
      lights,
      buttons,
    });
  }

  return output;
}

export function partOne(input: ReturnType<typeof parse>): string {
  for (const machine of input) {
    // const lightStates: boolean[][] = [new Array(machine.lights.length).fill(false)];
    // console.log(lightStates);
    // console.log(bfs(new Array(machine.lights.length).fill(false), machine.lights, machine.buttons));
    // console.log(toggleLights([true, false, false], [2]));
  }

  return "";
}

function bfs(initialState: boolean[], targetState: boolean[], buttons: Button[]): number {
  const queue = [initialState];
  const visited = new Set<string>();
  visited.add(initialState.join(","));
  let presses = 0;

  while (queue.length > 0) {
    // console.log(queue);
    for (let _i = 0; _i < queue.length; _i++) {
      const currentState = queue.shift()!; // dequeue
      if (currentState.every((el, i) => el === targetState[i])) return presses;

      for (const button of buttons) {
        // console.log(button);
        let newState = toggleLights(currentState, button);
        const stateKey = newState.join(",");

        if (!visited.has(stateKey)) {
          visited.add(stateKey);
          // console.log("pressed button", button);
          // console.log("adding", newState, "to queue");
          queue.push(newState);
        }
      }
      // console.log("blah");
    }
    presses++;
  }

  return -1;
}

function toggleLights(state: boolean[], button: Button) {
  let newState = [...state];
  // console.log("newState", newState);
  for (const light of button) {
    newState[light] = !newState[light];
  }
  return newState;
}

export function partTwo(input: ReturnType<typeof parse>): string {
  return "";
}
