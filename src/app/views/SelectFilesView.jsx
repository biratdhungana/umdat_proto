/**
 * Connects the Select files screen to the controller's state and actions.
 */
import { SelectFilesScreen } from '../../screens/SelectFilesScreen.jsx';

export function renderSelectFiles(app, { vm, resume }) {
  return (
    <SelectFilesScreen
      lang={vm.state.lang}
      state={vm.state}
      onFirst={(e) =>
        app.setState({
          selectFirst: e,
          selectSecond: '',
          compat: 'idle',
        })
      }
      onSecond={(e) =>
        app.setState({
          selectSecond: e,
          compat: 'checking',
        })
      }
      onCompat={(e) =>
        app.setState({
          compat: e,
        })
      }
      resumeStage={resume}
      onResumeActivity={() => app.resumeActivity()}
      onDelete={(e) =>
        app.setState((t) => {
          let n = e.reduce(
            (acc, item) => {
              acc[item] = true;
              return acc;
            },
            {
              ...t.deletedMerges,
            },
          );
          return !t.activeMerge || !e.includes(t.activeMerge)
            ? {
                deletedMerges: n,
              }
            : {
                deletedMerges: n,
                activeMerge: null,
                datasetReady: false,
                resumeStep: null,
                act: null,
                selectedIds: [],
                batchIds: [],
                drafts: {},
                resolved: {},
                done: null,
                committedBatch: [],
              };
        })
      }
      onOpen={() =>
        app.setState({
          datasetReady: true,
          activeMerge: null,
          noFlags: false,
          selectedIds: [],
          queueSelectionError: false,
          batchIds: [],
          batchIdx: 0,
          queueView: 'flags',
          resumeStep: null,
          act: null,
          drafts: {},
          resolved: {},
          answered: null,
          done: null,
          committedBatch: [],
          noChangeReview: false,
          noChangeCommitted: null,
          hiddenResolved: {},
          showHiddenResolved: false,
          qIdx: 0,
          filter: 'all',
          expanded: {},
          step: 'queue',
        })
      }
      onResume={(e, t) =>
        app.setState({
          datasetReady: true,
          activeMerge: e.id,
          noFlags: !!e.noFlags,
          selectedIds: [],
          queueSelectionError: false,
          batchIds: [],
          queueView: e.noFlags ? 'merged' : 'flags',
          resumeStep: null,
          step: 'queue',
          ...(t
            ? {
                act: null,
                drafts: {},
                resolved: {},
                answered: null,
                done: null,
                committedBatch: [],
                noChangeReview: false,
                noChangeCommitted: null,
                hiddenResolved: {},
                showHiddenResolved: false,
                qIdx: 0,
                filter: 'all',
              }
            : {}),
        })
      }
    />
  );
}
