import { observer } from "mobx-react";
import { Component } from "react";
import { doc, uiState } from "../../document/DocumentManager";
import { autorun } from "mobx";

import styles from "./PathAnimationPanel.module.css";
import Timeline from "./Timeline";
import AnimationSidebar from "./AnimationSidebar";
import React from "react";

type Props = object;

type State = {
  running: boolean;
  i: number;
};

class PathAnimationPanel extends Component<Props, State> {
  state = {
    running: false,
    i: 0
  };

  timerId = 0;
  totalTime = 20;
  then = Date.now();
  step = (dt: number) => this.incrementTimer(dt);

  onStart() {
    this.then = Date.now();
    this.setState({ running: true });
    if (Math.abs(this.totalTime - uiState.pathAnimationTimestamp) < 0.05) {
      uiState.setPathAnimationTimestamp(0);
    }
    window.cancelAnimationFrame(this.timerId);
    this.timerId = requestAnimationFrame(this.step);
  }

  incrementTimer(_: number) {
    const dt = Date.now() - this.then;
    this.then = Date.now();
    if (this.state.running) {
      const pathAnimationTimestamp = uiState.pathAnimationTimestamp;
      if (pathAnimationTimestamp > this.totalTime) {
        uiState.setPathAnimationTimestamp(0);
      } else {
        uiState.setPathAnimationTimestamp(pathAnimationTimestamp + dt / 1e3);
      }

      this.update();

      this.timerId = requestAnimationFrame(this.step);
    }
  }

  onStop(reset: boolean) {
    this.setState({ running: false });
    if (this.timerId !== 0) {
      window.cancelAnimationFrame(this.timerId);
    }
    if (reset) {
      uiState.setPathAnimationTimestamp(0);
      requestAnimationFrame(() => this.update());
    }
  }

  componentDidMount(): void {
    autorun(() => {
      const _ = doc.pathlist.activePathUUID;
      this.onStop(true);
    });
  }

  update() {
    this.setState({ ...this.state, i: this.state.i + 1 });
  }

  render() {
    return (
      <div className={styles.PathAnimationPanel}>
        <AnimationSidebar
          running={this.state.running}
          onStart={() => this.onStart()}
          onStop={(setZero) => this.onStop(setZero)}
          update={() => this.update()}
        ></AnimationSidebar>
        <Timeline i={this.state.i}></Timeline>
      </div>
    );
  }
}
export default observer(PathAnimationPanel);
