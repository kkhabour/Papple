# Papple implementation plan

Papple is a free set of UI components for React and React Native. Try an example, copy the code, and check the cost before adding it to your app.

The [review workflow](REVIEW.md) applies to every component below. Implementation checkmarks and independent acceptance are tracked separately. Use `npm run review:status -- --list` to see which items still need a reference or test contract.

## Delivery order

1. Publish this catalog and start the local documentation app with npm. Check theme persistence, keyboard search and a working example on narrow and wide screens.
2. Build reusable controls and a review workflow. Given a proposed change, a user opens the source, compares values and confirms or declines. Test a failure and retry with local data.
3. Fill in the web catalog in the groups below. Ship real examples that import public exports. Keep AI providers optional and isolate browser-only features.
4. Implement native controls and expose web previews. Record native and browser test coverage separately.
5. Measure production costs in a small consumer. Run type, behavior, browser and accessibility checks. Document limits and include screenshots and setup instructions for contributors.

## Reading the checklist

One row is one public component. The 250 entries include 220 web components and 30 native controls. A check means an implementation and runnable example pass the catalog checks. Checkmarks do not certify device testing, accessibility compliance or suitability for production. Track release checks separately. Themes, variants and recipes do not add to the count.

## Foundations (50)

Respond to a click, keyboard or touch input. Keep focus visible and labels readable in both themes.

- [x] Button
- [x] IconButton
- [x] ButtonGroup
- [x] ToggleButton
- [x] Link
- [x] Badge
- [x] Chip
- [x] Avatar
- [x] AvatarGroup
- [x] Card
- [x] Divider
- [x] Spacer
- [x] Stack
- [x] Grid
- [x] Container
- [x] Panel
- [x] Heading
- [x] Text
- [x] Kbd
- [x] Code
- [x] Quote
- [x] Alert
- [x] Banner
- [x] EmptyState
- [x] Skeleton
- [x] Spinner
- [x] Progress
- [x] Meter
- [x] Tooltip
- [x] Popover
- [x] Dialog
- [x] Drawer
- [x] Disclosure
- [x] Accordion
- [x] Checkbox
- [x] Switch
- [x] RadioGroup
- [x] Slider
- [x] TextField
- [x] TextArea
- [x] Select
- [x] SearchField
- [x] NumberField
- [x] PasswordField
- [x] FileInput
- [x] ColorPicker
- [x] DatePicker
- [x] TimePicker
- [x] RangeSlider
- [x] Toast

## Data display (25)

Preserve record identity, formatting and empty states when input changes.

- [x] Table
- [x] ReviewTable
- [x] MetricCard
- [x] MetricGroup
- [x] TrendChip
- [x] NumberValue
- [x] ListBox
- [x] Timeline
- [x] StatusList
- [x] Calendar
- [x] Heatmap
- [x] ActivityFeed
- [x] DescriptionList
- [x] FileTree
- [x] Kanban
- [x] TagList
- [x] DataList
- [x] KeyValueTable
- [x] Leaderboard
- [x] ComparisonTable
- [x] Checklist
- [x] EventLog
- [x] EmptyResults
- [x] AvatarList
- [x] DataSummary

## Charts (20)

Render supplied data, name the units and supply an accessible text alternative.

- [x] LineChart
- [x] AreaChart
- [x] BarChart
- [x] ColumnChart
- [x] PieChart
- [x] DonutChart
- [x] RadarChart
- [x] ScatterPlot
- [x] Sparkline
- [x] GaugeChart
- [x] StackedBarChart
- [x] GroupedBarChart
- [x] BubbleChart
- [x] WaterfallChart
- [x] CandlestickChart
- [x] LollipopChart
- [x] SlopeChart
- [x] FunnelChart
- [x] Histogram
- [x] BulletChart

## Navigation (15)

Keep the active destination visible and make each destination reachable by keyboard.

- [x] Navbar
- [x] Sidebar
- [x] Breadcrumbs
- [x] Pagination
- [x] Tabs
- [x] Stepper
- [x] SegmentedControl
- [x] CommandMenu
- [x] ContextMenu
- [x] Dropdown
- [x] Toolbar
- [x] TableOfContents
- [x] BottomNav
- [x] SkipLink
- [x] SplitPane

## Forms (20)

Submit typed values and show errors next to the field that needs attention.

- [x] Form
- [x] Fieldset
- [x] FormField
- [x] RequiredMark
- [x] FieldError
- [x] HelpText
- [x] CharacterCount
- [x] EmailField
- [x] PhoneField
- [x] URLField
- [x] CurrencyField
- [x] OTPInput
- [x] TagInput
- [x] DropZone
- [x] Rating
- [x] Autocomplete
- [x] MultiSelect
- [x] DateRangePicker
- [x] ConsentField
- [x] SubmitButton

## AI & chat (35)

Keep messages and context under the host’s control. Allow the host to replace sample data.

- [ ] ContextPicker
- [ ] PromptComposer
- [ ] SourceMessage
- [ ] EvidenceLink
- [ ] Conversation
- [ ] ChatMessage
- [ ] ChatAvatar
- [ ] TypingIndicator
- [ ] StreamingText
- [ ] PromptSuggestions
- [ ] ModelPicker
- [ ] AttachmentList
- [ ] CitationList
- [ ] ChatActions
- [ ] MessageFeedback
- [ ] TokenMeter
- [ ] CostEstimate
- [ ] PromptTemplate
- [ ] SystemPrompt
- [ ] ConversationList
- [ ] ConversationSearch
- [ ] ChatWelcome
- [ ] FollowUpList
- [ ] ChatError
- [ ] StopGeneration
- [ ] RegenerateButton
- [ ] MessageTimestamp
- [ ] SourcePreview
- [ ] PromptHistory
- [ ] PromptVariables
- [ ] ModelComparison
- [ ] ContextBudget
- [ ] MentionPicker
- [ ] StreamStatus
- [ ] ConversationExport

## Agent workflows (25)

Render explicit steps and outcomes. Only the host can authorize or execute actions.

- [ ] RunTimeline
- [ ] ConflictResolver
- [ ] ChangePreview
- [ ] ApprovalCard
- [ ] ActionReceipt
- [ ] AgentStatus
- [ ] ToolCall
- [ ] AgentRoster
- [ ] TaskPlan
- [ ] PermissionRequest
- [ ] MemoryConsent
- [ ] HandoffCard
- [ ] RetryPanel
- [ ] RunProgress
- [ ] StepLog
- [ ] AgentBudget
- [ ] RiskNotice
- [ ] MissingInfoForm
- [ ] EvidenceCoverage
- [ ] ActionQueue
- [ ] RunSummary
- [ ] PlanEditor
- [ ] PrivacyPreview
- [ ] ToolResult
- [ ] RecoveryPanel

## Voice & audio (15)

Use local audio and transcripts. Ask before accessing input devices.

- [ ] AudioPlayer
- [ ] Waveform
- [ ] VolumeControl
- [ ] MuteButton
- [ ] PlaybackSpeed
- [ ] SeekBar
- [ ] AudioLevel
- [ ] Transcript
- [ ] TranscriptSearch
- [ ] TranscriptEditor
- [ ] ChapterList
- [ ] Timecode
- [ ] VoicePicker
- [ ] SpeakButton
- [ ] MicrophonePicker

## Developer tools (15)

Preserve exact input and handle untrusted strings without executing code.

- [ ] CodeBlock
- [ ] CopyButton
- [ ] JsonTree
- [ ] DiffViewer
- [ ] TerminalOutput
- [ ] FileTabs
- [ ] PackageCommand
- [ ] KeyboardShortcut
- [ ] ColorSwatch
- [ ] RequestHeaders
- [ ] StatusCode
- [ ] LogViewer
- [ ] RegexTester
- [ ] UrlInspector
- [ ] MarkdownPreview

## Mobile (30)

Use React Native primitives. Exercise touch and accessibility in native builds separately from web previews.

- [ ] ActionSheet
- [ ] BottomSheet
- [ ] FloatingActionButton
- [ ] TabBar
- [ ] NavigationBar
- [ ] BackButton
- [ ] LargeTitle
- [ ] ListRow
- [ ] InsetList
- [ ] SectionHeader
- [ ] DisclosureRow
- [ ] CheckRow
- [ ] SelectionSheet
- [ ] StepControl
- [ ] SwipeRow
- [ ] PullToRefresh
- [ ] PageDots
- [ ] PagingView
- [ ] NumericPad
- [ ] PinPad
- [ ] DialPad
- [ ] SafeScreen
- [ ] KeyboardScreen
- [ ] ActivityOverlay
- [ ] InlineNotice
- [ ] ActionTile
- [ ] LongPressButton
- [ ] ProgressButton
- [ ] TouchSegment
- [ ] TouchRating
